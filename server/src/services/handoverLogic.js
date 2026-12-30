const priorityWeight = { low: 5, medium: 12, high: 22, critical: 30 };

export function checkCompleteness(data) {
  const checks = [
    { key: 'description', label: 'Description provided', ok: Boolean(data.description?.trim()) },
    { key: 'currentProgress', label: 'Current progress documented', ok: Boolean(data.currentProgress?.trim()) },
    { key: 'nextAction', label: 'Next action specified', ok: Boolean(data.nextAction?.trim()) },
    { key: 'dueDate', label: 'Deadline specified', ok: Boolean(data.dueDate) && !Number.isNaN(new Date(data.dueDate).getTime()) },
    { key: 'department', label: 'Department specified', ok: Boolean(data.department?.trim()) },
    { key: 'blockerDetails', label: 'Blocker context documented', ok: Boolean(data.blockerDetails?.trim()) || data.hasBlockers === false }
  ];
  const passed = checks.filter(c => c.ok).length;
  return { score: Math.round((passed / checks.length) * 100), checks, complete: passed === checks.length };
}

export function calculateRisk(data, now = new Date()) {
  let score = priorityWeight[data.priority] ?? 12;
  const due = data.dueDate ? new Date(data.dueDate) : null;
  if (due && due < now && data.status !== 'completed') score += 30;
  else if (due && (due - now) < 24 * 60 * 60 * 1000 && data.status !== 'completed') score += 18;
  if (!data.assignedTo) score += 15;
  if (data.assignedTo && !data.acknowledgedAt && !['completed', 'rejected'].includes(data.status)) score += 15;
  if (data.status === 'blocked' || data.blockerDetails?.trim()) score += 15;
  const completeness = checkCompleteness(data).score;
  if (completeness < 70) score += 15;
  score = Math.min(100, score);
  return { score, level: score >= 75 ? 'critical' : score >= 50 ? 'high' : score >= 25 ? 'medium' : 'low' };
}

export function recommendAssignees(users, handover, workloadMap = {}) {
  return users.filter(u => u.isActive !== false).map(user => {
    let score = 0;
    const reasons = [];
    if ((user.department || '').toLowerCase() === (handover.department || '').toLowerCase()) {
      score += 35; reasons.push('Same department');
    }
    const required = (handover.tags || []).map(s => String(s).toLowerCase());
    const skills = (user.skills || []).map(s => String(s).toLowerCase());
    const matches = required.filter(s => skills.includes(s));
    if (required.length) {
      score += Math.round((matches.length / required.length) * 40);
      if (matches.length) reasons.push(`${matches.length} matching skill(s)`);
    }
    const workload = workloadMap[String(user._id)] || 0;
    score += Math.max(0, 25 - workload * 5);
    reasons.push(`${workload} active responsibility/responsibilities`);
    return { user, score, reasons, workload };
  }).sort((a, b) => b.score - a.score).slice(0, 5);
}
