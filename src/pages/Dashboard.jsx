import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useCatalog } from '../app/App.jsx';
import { useStores } from '../hooks/index.js';
import { courseProgress, formatDate, resumeTarget } from '../lib/learning.js';
import DownloadControl from '../components/course/DownloadControl.jsx';
import Stats from '../components/dashboard/Stats.jsx';
import LearningInsights from '../components/dashboard/LearningInsights.jsx';
import StudyCrew from '../components/dashboard/StudyCrew.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import { Loading, Progress } from '../components/ui/index.jsx';

export default function Dashboard() {
  const courses = useCatalog();
  const [companion] = useState(() => {
    try { return ({ pomo: 'Pomo', buki: 'Buki', byte: 'Byte' })[sessionStorage.getItem('learnloop-agent')] || ''; } catch { return ''; }
  });
  const data = useStores('progress', 'attempts', 'drafts', 'downloads');
  if (!data) return <Loading />;
  if (data.error) throw data.error;
  const { progress, attempts, drafts, downloads } = data;

  const target = resumeTarget(courses, progress, drafts);
  const started = courses.filter((course) => courseProgress(course, progress).started);
  const saved = courses.filter((course) => downloads.some((d) => d.courseId === course.id && (d.hasCopy || d.status === 'complete')));
  const lessonInfo = (lessonId) => {
    for (const course of courses) {
      const lesson = course.lessons.find((item) => item.id === lessonId);
      if (lesson) return { course, lesson };
    }
    return null;
  };
  const activity = [
    ...progress.map((p) => ({ key: `p${p.lessonId}`, lessonId: p.lessonId, time: p.updatedAt, text: p.completed ? 'Completed' : 'Read' })),
    ...attempts.map((a) => ({ key: `a${a.id}`, lessonId: a.lessonId, time: a.answeredAt, text: `Quiz ${a.correct}/${a.total}` })),
  ]
    .filter((item) => lessonInfo(item.lessonId))
    .sort((a, b) => b.time - a.time)
    .slice(0, 5);

  return (
    <div className="page">
      <header className="hero">
        <p className="eyebrow">{new Intl.DateTimeFormat(undefined, { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())}</p>
        <h1>{progress.length ? 'Welcome back' : 'Welcome to LearnLoop'}</h1>
        <p>{progress.length ? 'Pick up where you stopped.' : 'Choose a course, download it and study with or without a connection.'}</p>
        {companion && <p className="dashboard-companion">{companion} is here to help you keep your momentum.</p>}
      </header>
      <Reveal><Stats
        completed={progress.filter((item) => item.completed).length}
        lessons={courses.reduce((sum, course) => sum + course.lessonCount, 0)}
        quizzes={attempts.length}
        saved={saved.length}
        courses={courses.length}
      /></Reveal>
      <Reveal><LearningInsights progress={progress} attempts={attempts} /></Reveal>
      <div className="dashboard">
        <div className="stack">
          <section className="resume" aria-labelledby="resume-title">
            {target ? (
              <>
                <p className="eyebrow">{progress.some((p) => p.lessonId === target.lesson.id) ? 'Continue learning' : 'Up next'} · {target.course.title}</p>
                <h2 id="resume-title">{target.lesson.title}</h2>
                <p className="muted">{target.lesson.objective}</p>
                <Progress value={target.percent} label="Lesson read" />
                <Link className="button primary" to={target.url}>
                  {target.inQuiz ? 'Continue quiz' : 'Continue lesson'} <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </>
            ) : (
              <>
                <p className="eyebrow">{progress.length ? 'All caught up' : 'Start here'}</p>
                <h2 id="resume-title">{progress.length ? 'You completed every lesson you started' : 'Your first lesson is a few minutes long'}</h2>
                <p className="muted">Browse the catalogue to choose what to study next.</p>
                <Link className="button primary" to="/explore">Explore courses</Link>
              </>
            )}
          </section>

          {saved.length < courses.length && (
            <section aria-labelledby="get-title">
              <h2 id="get-title">Download for offline</h2>
              <ul className="rows">
                {courses.filter((course) => !saved.includes(course)).map((course) => (
                  <li key={course.id}>
                    <div>
                      <Link to={`/courses/${course.id}`}>{course.title}</Link>
                      <p className="meta">{course.lessonCount} lessons · about {course.minutes} min</p>
                    </div>
                    <DownloadControl course={course} record={downloads.find((item) => item.courseId === course.id)} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="progress-title">
            <h2 id="progress-title">Your courses</h2>
            {started.length === 0 && <p className="muted">Courses you open appear here with your progress.</p>}
            <ul className="rows">
              {started.map((course) => {
                const { done, total, percent } = courseProgress(course, progress);
                return (
                  <li key={course.id}>
                    <div>
                      <Link to={`/courses/${course.id}`}>{course.title}</Link>
                      <p className="meta">{done} of {total} lessons completed</p>
                    </div>
                    <Progress value={percent} label={`${course.title} completion`} />
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        <div className="stack">
          <section aria-labelledby="saved-title">
            <h2 id="saved-title">On this device</h2>
            {saved.length === 0 ? (
              <p className="muted">No downloads yet. <Link to="/explore">Choose a course</Link> to keep it offline.</p>
            ) : (
              <ul className="plain">
                {saved.map((course) => (
                  <li key={course.id}>
                    <CheckCircle2 size={15} className="success-text" aria-hidden="true" />
                    <Link to={`/courses/${course.id}`}>{course.title}</Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <Reveal><StudyCrew /></Reveal>
          <section aria-labelledby="activity-title">
            <h2 id="activity-title">Recent activity</h2>
            {activity.length === 0 && <p className="muted">Nothing yet.</p>}
            <ul className="timeline">
              {activity.map((item) => {
                const { course, lesson } = lessonInfo(item.lessonId);
                return (
                  <li key={item.key}>
                    <Link to={`/courses/${course.id}/lessons/${lesson.id}`}>{lesson.title}</Link>
                    <p className="meta">{item.text} · {formatDate(item.time)}</p>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
