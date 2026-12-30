import Activity from '../models/Activity.js';
import Notification from '../models/Notification.js';

export async function recordActivity(handover, actor, action, details = '', recipient = null, type = 'system') {
  await Activity.create({ handover, actor, action, details });
  if (recipient && String(recipient) !== String(actor)) {
    await Notification.create({ recipient, handover, message: details || action, type });
  }
}
