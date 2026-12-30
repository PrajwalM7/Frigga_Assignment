import { Router } from 'express';
import User from '../models/User.js';
import Handover from '../models/Handover.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { recommendAssignees } from '../services/handoverLogic.js';

const router = Router();
router.use(protect);

router.get('/', asyncHandler(async (req, res) => {
  const users = await User.find({ isActive: true }).select('name email role department designation skills').sort({ name: 1 });
  res.json({ users });
}));

router.get('/recommendations/:handoverId', asyncHandler(async (req, res) => {
  const handover = await Handover.findById(req.params.handoverId);
  if (!handover) return res.status(404).json({ message: 'Handover not found' });
  const users = await User.find({ isActive: true, _id: { $ne: handover.createdBy } }).select('name email role department designation skills isActive');
  const active = await Handover.aggregate([
    { $match: { status: { $in: ['pending', 'accepted', 'in_progress', 'blocked'] }, assignedTo: { $ne: null } } },
    { $group: { _id: '$assignedTo', count: { $sum: 1 } } }
  ]);
  const map = Object.fromEntries(active.map(x => [String(x._id), x.count]));
  const recommendations = recommendAssignees(users, handover, map);
  res.json({ recommendations });
}));
export default router;
