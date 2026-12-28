import { Link, useParams } from 'react-router-dom';
import { Check } from 'lucide-react';
import { useCatalog } from '../app/App.jsx';
import { useConnection, useStores } from '../hooks/index.js';
import { courseProgress, formatBytes, resumeTarget } from '../lib/learning.js';
import DownloadControl, { AvailabilityTag } from '../components/course/DownloadControl.jsx';
import { Loading, Progress } from '../components/ui/index.jsx';
import NotFound from './NotFound.jsx';

export default function CourseDetails() {
  const { courseId } = useParams();
  const course = useCatalog().find((item) => item.id === courseId);
  const data = useStores('progress', 'downloads', 'drafts');
  const { online } = useConnection();
  if (!course) return <NotFound />;
  if (!data) return <Loading />;
  if (data.error) throw data.error;

  const record = data.downloads.find((item) => item.courseId === course.id);
  const stored = record?.status === 'complete' || record?.hasCopy;
  const summary = courseProgress(course, data.progress);
  const target = resumeTarget([course], data.progress.filter((p) => p.courseId === course.id), data.drafts);
  const readable = stored || online;

  return (
    <div className="page">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/explore">Explore courses</Link> <span aria-hidden="true">/</span> <span>{course.title}</span>
      </nav>
      <div className="course-layout">
        <div className="stack">
          <header>
            <h1>{course.title}</h1>
            <p className="meta">{course.category} · {course.level} · {course.lessonCount} lessons · about {course.minutes} min</p>
            <p>{course.description}</p>
          </header>

          <section>
            <h2>What you will be able to do</h2>
            <ul>{course.outcomes.map((outcome) => <li key={outcome}>{outcome}</li>)}</ul>
          </section>

          <section className="facts">
            <div><h3>Suitable for</h3><p>{course.audience}</p></div>
            <div><h3>Prerequisites</h3><p>{course.prerequisites}</p></div>
          </section>

          <section>
            <h2>Lessons</h2>
            {!readable && <p className="hint warning-text">This course is not downloaded, so its lessons cannot be opened offline.</p>}
            <ol className="lesson-list">
              {course.lessons.map((lesson, index) => {
                const item = data.progress.find((p) => p.lessonId === lesson.id);
                return (
                  <li key={lesson.id}>
                    <span className="lesson-number">{item?.completed ? <Check size={15} aria-label="Completed" /> : index + 1}</span>
                    <div>
                      {readable ? <Link to={`/courses/${course.id}/lessons/${lesson.id}`}>{lesson.title}</Link> : <span>{lesson.title}</span>}
                      <p className="meta">{lesson.objective}</p>
                    </div>
                    <span className="meta">{lesson.minutes} min</span>
                  </li>
                );
              })}
            </ol>
          </section>

          <p className="meta">Source: {course.source.name} ({course.source.licence}). <a href={course.source.reference} target="_blank" rel="noreferrer">Further reading</a></p>
        </div>

        <aside className="panel course-side">
          <AvailabilityTag record={record} />
          <div>
            <p className="meta">{summary.done} of {summary.total} lessons completed</p>
            <Progress value={summary.percent} label="Course completion" />
          </div>
          {readable && (
            <Link className="button primary" to={target?.url ?? `/courses/${course.id}/lessons/${course.lessons[0].id}`}>
              {target ? 'Continue learning' : summary.done ? 'Review course' : 'Start first lesson'}
            </Link>
          )}
          <DownloadControl course={course} record={record} />
          <p className="meta">Download size: {formatBytes(course.bytes)} (lessons and quizzes)</p>
        </aside>
      </div>
    </div>
  );
}
