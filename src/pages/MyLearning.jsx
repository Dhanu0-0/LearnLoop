import { Link } from 'react-router-dom';
import { Bookmark, Check, Trash2 } from 'lucide-react';
import { useCatalog } from '../app/App.jsx';
import { useStores } from '../hooks/index.js';
import { remove } from '../services/database.js';
import { courseProgress } from '../lib/learning.js';
import { EmptyState, Loading, PageHeader, Progress } from '../components/ui/index.jsx';

export default function MyLearning() {
  const courses = useCatalog();
  const data = useStores('progress', 'attempts', 'bookmarks');
  if (!data) return <Loading />;
  if (data.error) throw data.error;
  const { progress, attempts, bookmarks } = data;
  const started = courses.filter((course) => courseProgress(course, progress).started);
  const allLessons = courses.flatMap((course) => course.lessons.map((lesson) => ({ ...lesson, course })));
  const marked = [...bookmarks].sort((a, b) => b.createdAt - a.createdAt).map((b) => allLessons.find((l) => l.id === b.lessonId)).filter(Boolean);
  const best = (lessonId) => attempts.filter((a) => a.lessonId === lessonId).sort((a, b) => b.percent - a.percent)[0];

  return (
    <div className="page narrow">
      <PageHeader title="My learning" description="Lesson progress, best quiz scores and bookmarks saved on this device." />

      {started.length === 0 ? (
        <EmptyState title="No courses started" message="Open any lesson and it will be tracked here." to="/explore" action="Explore courses" />
      ) : (
        started.map((course) => {
          const summary = courseProgress(course, progress);
          return (
            <section key={course.id} className="learning-course">
              <div className="row between">
                <h2><Link to={`/courses/${course.id}`}>{course.title}</Link></h2>
                <Progress value={summary.percent} label={`${course.title} completion`} />
              </div>
              <div className="table-wrap">
                <table>
                  <thead><tr><th scope="col">Lesson</th><th scope="col">Status</th><th scope="col">Best quiz</th></tr></thead>
                  <tbody>
                    {course.lessons.map((lesson) => {
                      const record = progress.find((p) => p.lessonId === lesson.id);
                      const score = best(lesson.id);
                      return (
                        <tr key={lesson.id}>
                          <td><Link to={`/courses/${course.id}/lessons/${lesson.id}`}>{lesson.title}</Link></td>
                          <td>{record?.completed ? <span className="success-text"><Check size={14} aria-hidden="true" /> Completed</span> : record ? `${record.percent}% read` : 'Not started'}</td>
                          <td>{score ? `${score.correct}/${score.total}` : 'Not taken'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          );
        })
      )}

      <section aria-labelledby="bookmarks-title">
        <h2 id="bookmarks-title">Bookmarks</h2>
        {marked.length === 0 && <p className="muted">Use the bookmark button <Bookmark size={14} aria-label="bookmark icon" /> in a lesson to save it here.</p>}
        <ul className="rows">
          {marked.map((lesson) => (
            <li key={lesson.id}>
              <div>
                <Link to={`/courses/${lesson.course.id}/lessons/${lesson.id}`}>{lesson.title}</Link>
                <p className="meta">{lesson.course.title}</p>
              </div>
              <button type="button" className="icon-button" onClick={() => remove('bookmarks', lesson.id)} aria-label={`Remove bookmark for ${lesson.title}`}>
                <Trash2 size={16} />
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
