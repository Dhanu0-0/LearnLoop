// Pure functions over catalogue and learner data.
export function scoreQuiz(questions, answers) {
  const correct = questions.filter((question, index) => answers[index] === question.answer).length;
  return { correct, total: questions.length, percent: questions.length ? Math.round((correct / questions.length) * 100) : 0 };
}

export function courseProgress(course, progress) {
  const done = course.lessons.filter((lesson) => progress.some((item) => item.lessonId === lesson.id && item.completed)).length;
  const started = course.lessons.some((lesson) => progress.some((item) => item.lessonId === lesson.id));
  return { done, total: course.lessons.length, started, percent: Math.round((done / course.lessons.length) * 100) };
}

/** Where "Continue learning" should go, or null for a new learner. */
export function resumeTarget(courses, progress, drafts = []) {
  const recent = [...progress].sort((a, b) => b.updatedAt - a.updatedAt);
  for (const record of recent) {
    const course = courses.find((item) => item.id === record.courseId);
    const index = course?.lessons.findIndex((lesson) => lesson.id === record.lessonId) ?? -1;
    if (index < 0) continue;
    let lesson = course.lessons[index];
    let entry = record;
    if (record.completed && !drafts.some((draft) => draft.lessonId === lesson.id)) {
      // Next unfinished lesson, preferring those after the one just completed.
      const order = [...course.lessons.slice(index + 1), ...course.lessons.slice(0, index)];
      lesson = order.find((item) => !progress.some((p) => p.lessonId === item.id && p.completed));
      if (!lesson) continue;
      entry = progress.find((item) => item.lessonId === lesson.id);
    }
    const inQuiz = drafts.some((draft) => draft.lessonId === lesson.id);
    return { course, lesson, percent: entry?.percent ?? 0, inQuiz, url: `/courses/${course.id}/lessons/${lesson.id}${inQuiz ? '/quiz' : ''}` };
  }
  return null;
}

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes)) return 'Unknown';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${(bytes / 1024 ** 3).toFixed(1)} GB`;
}

export const formatDate = (time) => new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(time);
