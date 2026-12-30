import { Router } from 'express';
import mongoose from 'mongoose';
import Handover from '../models/Handover.js';
import User from '../models/User.js';
import Activity from '../models/Activity.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/errors.js';
import { checkCompleteness, calculateRisk } from '../services/handoverLogic.js';
import { recordActivity } from '../services/recordActivity.js';

const router = Router();
router.use(protect);

const populated = q => q.populate('createdBy', 'name email department').populate('assignedTo', 'name email department skills').populate('dependencies', 'title status dueDate priority');

router.get('/', asyncHandler(async (req, res) => {
  const { status, priority, search, mine } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (mine === 'true') filter.$or = [{ createdBy: req.user._id }, { assignedTo: req.user._id }];
  if (search) filter.$and = [{ $or: [
    { title: { $regex: search, $options: 'i' } },
    { description: { $regex: search, $options: 'i' } },
    { department: { $regex: search, $options: 'i' } }
  ] }];
  const handovers = await populated(Handover.find(filter).sort({ createdAt: -1 }).limit(200));
  res.json({ handovers: handovers.map(h => ({ ...h.toObject(), completeness: checkCompleteness(h), risk: calculateRisk(h) })) });
}));

router.post('/', asyncHandler(async (req, res) => {
  const { title, description, currentProgress, nextAction, department, priority, dueDate, blockerDetails, tags, hasBlockers } = req.body;
  const data = { title, description, currentProgress, nextAction, department, priority, dueDate, blockerDetails, tags, hasBlockers };
  const completeness = checkCompleteness(data);
  if (!title || !description || !currentProgress || !nextAction || !department || !dueDate) throw new AppError('Complete all required handover fields before saving');
  if (new Date(dueDate) < new Date(Date.now() - 86400000)) throw new AppError('Due date cannot be in the past');
  const handover = await Handover.create({ ...data, createdBy: req.user._id, status: 'pending' });
  await recordActivity(handover._id, req.user._id, 'created', `Created handover: ${title}`);
  const result = await populated(Handover.findById(handover._id));
  res.status(201).json({ handover: { ...result.toObject(), completeness, risk: calculateRisk(result) } });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const handover = await populated(Handover.findById(req.params.id));
  if (!handover) throw new AppError('Handover not found', 404);
  res.json({ handover: { ...handover.toObject(), completeness: checkCompleteness(handover), risk: calculateRisk(handover) } });
}));

router.patch('/:id', asyncHandler(async (req, res) => {
  const handover = await Handover.findById(req.params.id);
  if (!handover) throw new AppError('Handover not found', 404);
  if (String(handover.createdBy) !== String(req.user._id) && !['admin', 'manager'].includes(req.user.role)) throw new AppError('Only the creator or a manager can edit this handover', 403);
  if (['completed'].includes(handover.status)) throw new AppError('Completed handovers cannot be edited');
  const allowed = ['title', 'description', 'currentProgress', 'nextAction', 'department', 'priority', 'dueDate', 'blockerDetails', 'tags'];
  for (const key of allowed) if (req.body[key] !== undefined) handover[key] = req.body[key];
  await handover.save();
  await recordActivity(handover._id, req.user._id, 'updated', 'Updated handover details', handover.assignedTo, 'system');
  const result = await populated(Handover.findById(handover._id));
  res.json({ handover: { ...result.toObject(), completeness: checkCompleteness(result), risk: calculateRisk(result) } });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  const handover = await Handover.findById(req.params.id);
  if (!handover) throw new AppError('Handover not found', 404);
  if (String(handover.createdBy) !== String(req.user._id) && req.user.role !== 'admin') throw new AppError('Only creator or admin can delete', 403);
  await Handover.deleteOne({ _id: handover._id });
  await Activity.deleteMany({ handover: handover._id });
  res.json({ message: 'Handover deleted' });
}));

router.post('/:id/assign', asyncHandler(async (req, res) => {
  const handover = await Handover.findById(req.params.id);
  if (!handover) throw new AppError('Handover not found', 404);
  if (String(handover.createdBy) !== String(req.user._id) && !['admin', 'manager'].includes(req.user.role)) throw new AppError('Not authorized to assign this handover', 403);
  const assignee = await User.findOne({ _id: req.body.assignedTo, isActive: true });
  if (!assignee) throw new AppError('Choose an active team member');
  if (String(assignee._id) === String(handover.createdBy)) throw new AppError('Choose someone other than the creator');
  handover.assignedTo = assignee._id;
  handover.status = 'pending';
  handover.acknowledgedAt = null;
  await handover.save();
  await recordActivity(handover._id, req.user._id, 'assigned', `Assigned to ${assignee.name}`, assignee._id, 'assignment');
  res.json({ handover: await populated(Handover.findById(handover._id)) });
}));

router.post('/:id/acknowledge', asyncHandler(async (req, res) => {
  const handover = await Handover.findById(req.params.id);
  if (!handover) throw new AppError('Handover not found', 404);
  if (String(handover.assignedTo) !== String(req.user._id)) throw new AppError('Only the assigned employee can respond', 403);
  const { decision, reason } = req.body;
  if (!['accept', 'reject', 'clarify'].includes(decision)) throw new AppError('Decision must be accept, reject or clarify');
  if (decision === 'reject' && !String(reason || '').trim()) throw new AppError('Please provide a rejection reason');
  if (decision === 'accept') {
    handover.status = 'accepted'; handover.acknowledgedAt = new Date(); handover.rejectionReason = '';
  } else if (decision === 'reject') {
    handover.status = 'rejected'; handover.rejectionReason = reason;
  } else {
    handover.status = 'pending'; handover.rejectionReason = `Clarification requested: ${reason || 'More information needed'}`;
  }
  await handover.save();
  await recordActivity(handover._id, req.user._id, decision, reason || `Handover ${decision}ed`, handover.createdBy, 'acknowledgement');
  res.json({ handover: await populated(Handover.findById(handover._id)) });
}));

router.post('/:id/comments', asyncHandler(async (req, res) => {
  const handover = await Handover.findById(req.params.id);
  if (!handover) throw new AppError('Handover not found', 404);
  const message = String(req.body.message || '').trim();
  if (!message || message.length > 1000) throw new AppError('Comment must contain 1–1000 characters');
  handover.comments.push({ user: req.user._id, message });
  await handover.save();
  await recordActivity(handover._id, req.user._id, 'commented', message, handover.assignedTo, 'comment');
  res.status(201).json({ comments: handover.comments });
}));

router.post('/:id/dependencies', asyncHandler(async (req, res) => {
  const handover = await Handover.findById(req.params.id);
  const dependency = await Handover.findById(req.body.dependencyId);
  if (!handover || !dependency) throw new AppError('Handover or dependency not found', 404);
  if (String(handover._id) === String(dependency._id)) throw new AppError('A handover cannot depend on itself');
  if (dependency.dependencies.some(id => String(id) === String(handover._id))) throw new AppError('This would create a circular dependency');
  if (!handover.dependencies.some(id => String(id) === String(dependency._id))) handover.dependencies.push(dependency._id);
  await handover.save();
  await recordActivity(handover._id, req.user._id, 'dependency_added', `Added prerequisite: ${dependency.title}`);
  res.json({ handover: await populated(Handover.findById(handover._id)) });
}));

router.post('/:id/complete', asyncHandler(async (req, res) => {
  const handover = await Handover.findById(req.params.id).populate('dependencies');
  if (!handover) throw new AppError('Handover not found', 404);
  if (String(handover.assignedTo) !== String(req.user._id) && !['admin', 'manager'].includes(req.user.role)) throw new AppError('Only the assignee or a manager can complete this handover', 403);
  const unresolved = handover.dependencies.filter(d => d.status !== 'completed');
  if (unresolved.length) throw new AppError(`Cannot complete: ${unresolved.length} prerequisite(s) remain open`);
  if (!['accepted', 'in_progress', 'blocked'].includes(handover.status)) throw new AppError('Handover must be accepted before completion');
  handover.status = 'completed'; handover.completedAt = new Date();
  await handover.save();
  await recordActivity(handover._id, req.user._id, 'completed', 'Responsibility marked as completed', handover.createdBy, 'system');
  res.json({ handover: await populated(Handover.findById(handover._id)) });
}));

router.get('/:id/activities', asyncHandler(async (req, res) => {
  const activities = await Activity.find({ handover: req.params.id }).populate('actor', 'name role').sort({ createdAt: -1 });
  res.json({ activities });
}));

export default router;
