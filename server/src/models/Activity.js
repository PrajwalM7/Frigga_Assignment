import mongoose from 'mongoose';
const activitySchema = new mongoose.Schema({
  handover: { type: mongoose.Schema.Types.ObjectId, ref: 'Handover', required: true, index: true },
  actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  action: { type: String, required: true },
  details: { type: String, default: '' },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { timestamps: true });
export default mongoose.model('Activity', activitySchema);
