function timestamp(value) {
  const result = typeof value === 'number' ? value : Date.parse(value);
  return Number.isFinite(result) ? result : 0;
}
function dateLabel(date) { return new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(date); }

export default function LearningInsights({ progress, attempts }) {
  const today = new Date(); today.setHours(23, 59, 59, 999);
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today); date.setDate(today.getDate() - (6 - index)); date.setHours(0, 0, 0, 0);
    const end = new Date(date); end.setHours(23, 59, 59, 999);
    const completed = progress.filter((item) => item.completed && timestamp(item.updatedAt) >= date.getTime() && timestamp(item.updatedAt) <= end.getTime()).length;
    return { date, completed };
  });
  const max = Math.max(1, ...days.map((day) => day.completed));
  const cutoff = today.getTime() - 6 * 24 * 60 * 60 * 1000;
  const weeklyAttempts = attempts.filter((item) => timestamp(item.answeredAt) >= cutoff && timestamp(item.answeredAt) <= today.getTime());
  const correct = weeklyAttempts.reduce((sum, item) => sum + (Number(item.correct) || 0), 0);
  const total = weeklyAttempts.reduce((sum, item) => sum + (Number(item.total) || 0), 0);
  const accuracy = total ? Math.round((correct / total) * 100) : 0;
  const lessonCount = days.reduce((sum, day) => sum + day.completed, 0);

  return <section className="insights-grid" aria-label="Learning insights">
    <article className="insight-card activity-insight"><div className="insight-heading"><div><p className="eyebrow">LAST 7 DAYS</p><h2>Learning activity</h2></div><span className="insight-value">{lessonCount}<small> lessons</small></span></div><div className="week-chart" role="img" aria-label={`Completed ${lessonCount} lessons in the last seven days`}>
      {days.map(({ date, completed }, index) => <div className="week-day" key={date.toISOString()}><div className="bar-track"><span className={completed ? 'has-value' : ''} style={{ '--bar-height': `${Math.max(7, completed / max * 100)}%`, '--bar-delay': `${index * 55}ms` }} title={`${completed} completed`} /></div><small>{dateLabel(date)}</small></div>)}
    </div><p className="insight-foot">Completed lessons by day</p></article>
    <article className="insight-card accuracy-insight"><div className="insight-heading"><div><p className="eyebrow">QUIZ CHECK-IN</p><h2>Accuracy</h2></div><span className="accuracy-period">THIS WEEK</span></div><div className="accuracy-body"><div className="accuracy-ring" role="img" aria-label={total ? `Quiz accuracy ${accuracy} percent this week` : 'No quiz attempts this week'}><svg viewBox="0 0 120 120" aria-hidden="true"><circle className="accuracy-track" cx="60" cy="60" r="48" pathLength="100" /><circle className="accuracy-progress" cx="60" cy="60" r="48" pathLength="100" strokeDasharray={`${accuracy} ${100 - accuracy}`} /></svg><span>{total ? `${accuracy}%` : '—'}</span></div><div className="accuracy-copy"><strong>{total ? `${correct} of ${total}` : 'Your first quiz is waiting'}</strong><p>{total ? 'questions correct in recent quizzes' : 'Take a course quiz to see your accuracy here.'}</p><small>{weeklyAttempts.length} {weeklyAttempts.length === 1 ? 'quiz' : 'quizzes'} this week</small></div></div></article>
  </section>;
}
