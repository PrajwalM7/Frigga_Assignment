import test from 'node:test';
import assert from 'node:assert/strict';
import { checkCompleteness, calculateRisk, recommendAssignees } from '../src/services/handoverLogic.js';

test('completeness checker returns full score for complete handover', () => {
  const result = checkCompleteness({ description: 'd', currentProgress: 'p', nextAction: 'n', dueDate: new Date(), department: 'Engineering', hasBlockers: false });
  assert.equal(result.score, 100);
  assert.equal(result.complete, true);
});
test('risk score increases for overdue unassigned critical work', () => {
  const result = calculateRisk({ priority: 'critical', dueDate: new Date(Date.now() - 10000), status: 'pending', assignedTo: null });
  assert.ok(result.score >= 75);
  assert.equal(result.level, 'critical');
});
test('assignee recommendation ranks matching department and skills', () => {
  const users = [
    { _id: '1', department: 'Engineering', skills: ['api'], isActive: true },
    { _id: '2', department: 'Support', skills: ['support'], isActive: true }
  ];
  const result = recommendAssignees(users, { department: 'Engineering', tags: ['api'] }, {});
  assert.equal(String(result[0].user._id), '1');
});
