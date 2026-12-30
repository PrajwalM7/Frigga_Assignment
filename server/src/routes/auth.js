import { Router } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/errors.js';

const router = Router();
const safeUser = user => ({ id: user._id, name: user.name, email: user.email, role: user.role, department: user.department, designation: user.designation, skills: user.skills });
const tokenFor = user => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '2d' });

router.post('/register', asyncHandler(async (req, res) => {
  const { name, email, password, department, designation, skills } = req.body;
  if (!name || !email || !password) throw new AppError('Name, email and password are required');
  if (password.length < 8) throw new AppError('Password must contain at least 8 characters');
  if (await User.findOne({ email: String(email).toLowerCase() })) throw new AppError('Email is already registered', 409);
  const user = await User.create({ name, email, password, department, designation, skills: Array.isArray(skills) ? skills : [] });
  res.status(201).json({ token: tokenFor(user), user: safeUser(user) });
}));

router.post('/login', asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: String(email || '').toLowerCase() }).select('+password');
  if (!user || !user.isActive || !(await user.comparePassword(password || ''))) throw new AppError('Invalid email or password', 401);
  res.json({ token: tokenFor(user), user: safeUser(user) });
}));

router.get('/me', protect, (req, res) => res.json({ user: safeUser(req.user) }));
export default router;
