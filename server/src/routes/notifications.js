import { Router } from 'express';
import Notification from '../models/Notification.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/errors.js';
const router = Router();
router.use(protect);
router.get('/', asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ recipient: req.user._id }).populate('handover', 'title').sort({ createdAt: -1 }).limit(50);
  res.json({ notifications, unread: notifications.filter(n => !n.readAt).length });
}));
router.patch('/:id/read', asyncHandler(async (req, res) => {
  const n = await Notification.findOne({ _id: req.params.id, recipient: req.user._id });
  if (!n) throw new AppError('Notification not found', 404);
  n.readAt = new Date(); await n.save();
  res.json({ notification: n });
}));
export default router;
