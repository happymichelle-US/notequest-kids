const DAY_MS = 24 * 60 * 60 * 1000;

const dayStart = (dateStr) => {
  const d = new Date(dateStr);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

const summarize = (attempts) => {
  if (!attempts.length) return { total: 0, correct: 0, accuracy: 0, noteBreakdown: {} };
  const noteBreakdown = {};
  let correct = 0;
  for (const { note, correct: c } of attempts) {
    if (!noteBreakdown[note]) noteBreakdown[note] = { attempts: 0, correct: 0 };
    noteBreakdown[note].attempts++;
    if (c) { noteBreakdown[note].correct++; correct++; }
  }
  return {
    total: attempts.length,
    correct,
    accuracy: Math.round((correct / attempts.length) * 100),
    noteBreakdown,
  };
};

export const getDailyReport = (allAttempts, dateStr) => {
  const start = dayStart(dateStr);
  const end = start + DAY_MS;
  return summarize(allAttempts.filter(a => a.timestamp >= start && a.timestamp < end));
};

export const getWeeklyReport = (allAttempts) => {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const label = d.toLocaleDateString('en-US', { weekday: 'short' });
    days.push({ dateStr, label, ...getDailyReport(allAttempts, dateStr) });
  }
  return days;
};

export const todayStr = () => new Date().toISOString().split('T')[0];

export const formatDate = (dateStr) =>
  new Date(dateStr).toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  });
