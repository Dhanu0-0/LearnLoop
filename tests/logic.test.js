import { describe, expect, it } from 'vitest';
import { courses } from '../content/index.js';
import { parseQuiz } from '../api/_lib/validate.js';
import { allow } from '../api/_lib/rateLimit.js';
import { resumeTarget, scoreQuiz } from '../src/lib/learning.js';
import { filterCourses } from '../src/lib/filter.js';

describe('content', () => {
  it('has unique lesson ids and valid quizzes', () => {
    const lessons = courses.flatMap((course) => course.lessons);
    expect(new Set(lessons.map((l) => l.id)).size).toBe(lessons.length);
    for (const lesson of lessons) expect(parseQuiz(JSON.stringify({ questions: lesson.quiz }))).not.toBeNull();
  });
});

describe('quiz', () => {
  it('scores actual answers', () => {
    const questions = [{ answer: 1 }, { answer: 0 }, { answer: 2 }];
    expect(scoreQuiz(questions, [1, 2, 2])).toEqual({ correct: 2, total: 3, percent: 67 });
  });
  it('rejects malformed AI quizzes', () => {
    expect(parseQuiz('nonsense')).toBeNull();
    expect(parseQuiz('{"questions":[{"q":"a","why":"b","options":["x","x"],"answer":0}]}')).toBeNull();
    expect(parseQuiz('{"questions":[{"q":"a","why":"b","options":["x","y"],"answer":2}]}')).toBeNull();
  });
});

describe('catalogue', () => {
  it('searches and filters', () => {
    expect(filterCourses(courses, { query: 'phishing' }).map((c) => c.id)).toEqual(['internet-security']);
    expect(filterCourses(courses, { category: 'Programming' })).toHaveLength(1);
    expect(filterCourses(courses, { query: 'python', category: 'Security' })).toHaveLength(0);
  });
});

describe('resume', () => {
  it('moves to the next lesson after completion', () => {
    const progress = [{ courseId: 'python-basics', lessonId: 'py-01', completed: true, updatedAt: 1, percent: 100 }];
    expect(resumeTarget(courses, progress).lesson.id).toBe('py-02');
    expect(resumeTarget(courses, [])).toBeNull();
  });
});

describe('rate limit', () => {
  it('blocks the eleventh request in a minute', () => {
    for (let i = 0; i < 10; i += 1) expect(allow('a', 1000)).toBe(true);
    expect(allow('a', 1000)).toBe(false);
    expect(allow('a', 70_000)).toBe(true);
  });
});
