import mongoose from 'mongoose';
const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  handover: { type: mongoose.Schema.Types.ObjectId, ref: 'Handover' },
  message: { type: String, required: true },
  type: { type: String, enum: ['assignment', 'acknowledgement', 'risk', 'escalation', 'comment', 'system'], default: 'system' },
  readAt: Date
}, { timestamps: true });
export default mongoose.model('Notification', notificationSchema);
