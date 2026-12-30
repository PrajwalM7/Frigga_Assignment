import dotenv from 'dotenv';
dotenv.config();
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Handover from './models/Handover.js';
import { recordActivity } from './services/recordActivity.js';

await connectDB();
await User.deleteMany({ email: /@relaydesk\.demo$/ });
await Handover.deleteMany({});
const users = await User.create([
  { name: 'Avery Morgan', email: 'admin@relaydesk.demo', password: 'RelayDesk123!', role: 'admin', department: 'Operations', designation: 'Administrator', skills: ['operations', 'support', 'incident'] },
  { name: 'Jordan Lee', email: 'manager@relaydesk.demo', password: 'RelayDesk123!', role: 'manager', department: 'Engineering', designation: 'Team Lead', skills: ['engineering', 'api', 'deployment'] },
  { name: 'Taylor Kim', email: 'employee@relaydesk.demo', password: 'RelayDesk123!', role: 'employee', department: 'Engineering', designation: 'Developer', skills: ['engineering', 'api', 'react'] },
  { name: 'Sam Rivera', email: 'sam@relaydesk.demo', password: 'RelayDesk123!', role: 'employee', department: 'Support', designation: 'Support Specialist', skills: ['support', 'incident', 'client'] }
]);
const [admin, manager, employee, support] = users;
const sample = await Handover.create([
  { title: 'Resolve payment gateway timeout', description: 'Investigate intermittent payment timeouts reported by checkout users.', currentProgress: 'Logs reviewed; timeout appears after upstream retry.', nextAction: 'Compare gateway latency and deploy retry configuration after approval.', department: 'Engineering', priority: 'critical', dueDate: new Date(Date.now() + 18 * 3600000), createdBy: manager._id, assignedTo: employee._id, status: 'accepted', acknowledgedAt: new Date(), tags: ['api', 'engineering'], blockerDetails: 'Waiting for staging credentials from platform team.' },
  { title: 'Prepare customer onboarding notes', description: 'Transfer current onboarding progress and customer-specific requirements.', currentProgress: 'Three of four setup steps are complete.', nextAction: 'Confirm final access permissions with the customer.', department: 'Support', priority: 'high', dueDate: new Date(Date.now() + 36 * 3600000), createdBy: support._id, assignedTo: manager._id, status: 'pending', tags: ['support', 'client'], blockerDetails: 'Customer approval is pending.' },
  { title: 'Review deployment checklist', description: 'Review production readiness checklist for the next release.', currentProgress: 'Infrastructure checks are complete.', nextAction: 'Review rollback plan and sign off.', department: 'Engineering', priority: 'medium', dueDate: new Date(Date.now() + 4 * 86400000), createdBy: employee._id, assignedTo: support._id, status: 'in_progress', acknowledgedAt: new Date(), tags: ['deployment', 'engineering'], blockerDetails: '' }
]);
await recordActivity(sample[0]._id, manager._id, 'created', 'Created seeded example handover');
await recordActivity(sample[0]._id, manager._id, 'assigned', 'Assigned to Taylor Kim');
await recordActivity(sample[0]._id, employee._id, 'accept', 'Accepted responsibility');
console.log('Seed complete. Demo users use password RelayDesk123!');
await mongoose.disconnect();
