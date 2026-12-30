import { Router } from 'express';
import Handover from '../models/Handover.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { calculateRisk } from '../services/handoverLogic.js';

const router = Router();
router.use(protect);
router.get('/overview', asyncHandler(async (req, res) => {
  const all = await Handover.find().populate('assignedTo', 'name department');
  const users = await User.find({ isActive: true }).select('name department role');
  const now = new Date();
  const counts = { total: all.length, pending: 0, accepted: 0, in_progress: 0, blocked: 0, completed: 0, rejected: 0, overdue: 0, highRisk: 0 };
  const workload = {};
  const departments = {};
  for (const h of all) {
    counts[h.status] = (counts[h.status] || 0) + 1;
    if (h.dueDate < now && h.status !== 'completed') counts.overdue++;
    if (calculateRisk(h).score >= 50) counts.highRisk++;
    if (h.assignedTo) {
      const key = String(h.assignedTo._id);
      workload[key] = workload[key] || { user: h.assignedTo.name, department: h.assignedTo.department, active: 0, overdue: 0 };
      if (h.status !== 'completed') workload[key].active++;
      if (h.dueDate < now && h.status !== 'completed') workload[key].overdue++;
    }
    const dep = h.department || 'General';
    departments[dep] = departments[dep] || { department: dep, total: 0, completed: 0, overdue: 0 };
    departments[dep].total++;
    if (h.status === 'completed') departments[dep].completed++;
    if (h.dueDate < now && h.status !== 'completed') departments[dep].overdue++;
  }
  res.json({ counts, workload: Object.values(workload), departments: Object.values(departments), users: users.length });
}));
export default router;
