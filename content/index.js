import python from './courses/python-basics.js';
import ml from './courses/ai-ml-fundamentals.js';
import security from './courses/internet-security.js';

export const courses = [python, ml, security];

export function findLesson(lessonId) {
  for (const course of courses) {
    const lesson = course.lessons.find((item) => item.id === lessonId);
    if (lesson) return { course, lesson };
  }
  return null;
}
