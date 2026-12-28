import { Link, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useCatalog } from '../app/App.jsx';
import { useStores } from '../hooks/index.js';
import { filterCourses } from '../lib/filter.js';
import DownloadControl, { AvailabilityTag } from '../components/course/DownloadControl.jsx';
import { PageHeader } from '../components/ui/index.jsx';
import Reveal from '../components/ui/Reveal.jsx';

export default function Explore() {
  const courses = useCatalog();
  const data = useStores('downloads');
  const [params, setParams] = useSearchParams();
  const filters = { query: params.get('q') ?? '', category: params.get('category') ?? '', level: params.get('level') ?? '' };
  const results = filterCourses(courses, filters);
  const categories = [...new Set(courses.map((course) => course.category))];
  const levels = [...new Set(courses.map((course) => course.level))];

  const update = (name, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    setParams(next, { replace: true });
  };

  return (
    <div className="page">
      <PageHeader title="Explore courses" description="Short courses with lessons and quizzes. Download one to study offline." />

      <div className="filters">
        <label className="search">
          <Search size={17} aria-hidden="true" />
          <span className="sr-only">Search courses and lessons</span>
          <input type="search" value={filters.query} onChange={(event) => update('q', event.target.value)} placeholder="Search courses and lessons" />
        </label>
        <label className="select">
          <span>Difficulty</span>
          <select value={filters.level} onChange={(event) => update('level', event.target.value)}>
            <option value="">All levels</option>
            {levels.map((level) => <option key={level}>{level}</option>)}
          </select>
        </label>
        <div className="chips" role="group" aria-label="Category">
          {['', ...categories].map((category) => (
            <button key={category} type="button" className="chip" aria-pressed={filters.category === category} onClick={() => update('category', category)}>
              {category || 'All categories'}
            </button>
          ))}
        </div>
      </div>

      <p className="meta" role="status">{results.length} {results.length === 1 ? 'course' : 'courses'}</p>

      {results.length === 0 ? (
        <div className="empty">
          <h2>No courses match</h2>
          <p className="muted">Try a shorter search or remove a filter.</p>
          <button type="button" className="button" onClick={() => setParams({}, { replace: true })}>Clear search and filters</button>
        </div>
      ) : (
        <Reveal><ul className="course-grid">
          {results.map((course) => (
            <li key={course.id} className="course-card">
              <img src={course.thumbnail} alt="" width="320" height="140" />
              <div className="course-card-body">
                <AvailabilityTag record={data?.downloads?.find((item) => item.courseId === course.id)} />
                <h2><Link to={`/courses/${course.id}`}>{course.title}</Link></h2>
                <p>{course.summary}</p>
                <p className="meta">{course.category} · {course.level} · {course.lessonCount} lessons · about {course.minutes} min</p>
                <DownloadControl course={course} record={data?.downloads?.find((item) => item.courseId === course.id)} />
              </div>
            </li>
          ))}
        </ul></Reveal>
      )}
    </div>
  );
}
