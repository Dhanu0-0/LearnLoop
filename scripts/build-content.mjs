// Turns content/ into the static JSON the browser fetches:
//   public/content/catalog.json        metadata only (precached by the service worker)
//   public/content/courses/<id>.json   lesson bodies and quizzes (stored only on download)
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { courses } from '../content/index.js';

const out = new URL('../public/content/', import.meta.url);
rmSync(out, { recursive: true, force: true });
mkdirSync(new URL('courses/', out), { recursive: true });

const catalog = courses.map((course) => {
  const body = JSON.stringify(course);
  writeFileSync(new URL(`courses/${course.id}.json`, out), body);
  const { lessons, ...meta } = course;
  return {
    ...meta,
    lessonCount: lessons.length,
    minutes: lessons.reduce((sum, lesson) => sum + lesson.minutes, 0),
    bytes: Buffer.byteLength(body),
    lessons: lessons.map(({ id, title, minutes, objective }) => ({ id, title, minutes, objective })),
  };
});

writeFileSync(new URL('catalog.json', out), JSON.stringify({ courses: catalog }));
console.log(`Content: ${catalog.length} courses written to public/content`);
