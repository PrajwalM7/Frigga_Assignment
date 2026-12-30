import mongoose from 'mongoose';

const handoverSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 140 },
  description: { type: String, required: true, trim: true, maxlength: 3000 },
  currentProgress: { type: String, required: true, trim: true, maxlength: 2000 },
  nextAction: { type: String, required: true, trim: true, maxlength: 1000 },
  department: { type: String, required: true, trim: true },
  priority: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
  status: { type: String, enum: ['draft', 'pending', 'accepted', 'rejected', 'in_progress', 'blocked', 'completed'], default: 'pending' },
  dueDate: { type: Date, required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  acknowledgedAt: Date,
  rejectionReason: { type: String, default: '' },
  blockerDetails: { type: String, default: '' },
  tags: [{ type: String, trim: true }],
  dependencies: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Handover' }],
  comments: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    message: { type: String, required: true, maxlength: 1000 },
    createdAt: { type: Date, default: Date.now }
  }],
  completedAt: Date
}, { timestamps: true });

handoverSchema.index({ status: 1, dueDate: 1 });
handoverSchema.index({ assignedTo: 1, status: 1 });
handoverSchema.index({ createdBy: 1, createdAt: -1 });
export default mongoose.model('Handover', handoverSchema);
