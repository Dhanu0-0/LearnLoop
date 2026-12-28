export function filterCourses(courses, { query = '', category = '', level = '' }) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return courses.filter((course) => {
    if (category && course.category !== category) return false;
    if (level && course.level !== level) return false;
    const text = [course.title, course.summary, course.category, ...course.lessons.map((lesson) => lesson.title)].join(' ').toLowerCase();
    return words.every((word) => text.includes(word));
  });
}
