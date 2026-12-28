import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Bookmark, BookmarkCheck, CheckCircle2, Cloud, HardDrive, MessageSquareText } from 'lucide-react';
import { useCatalog } from '../app/App.jsx';
import { useAsync, useConnection, useStores } from '../hooks/index.js';
import { loadLesson } from '../services/offline.js';
import { saveProgress } from '../services/progress.js';
import { get, put, remove } from '../services/database.js';
import Blocks from '../components/lesson/Blocks.jsx';
import BukiLessonGuide from '../components/lesson/BukiLessonGuide.jsx';
import { EmptyState, ErrorState, Loading, Tag } from '../components/ui/index.jsx';
import NotFound from './NotFound.jsx';

const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-');

/** Restores the saved reading position, then records it while the learner scrolls. */
function useReadingPosition(courseId, lessonId, ready) {
  const [read, setRead] = useState(0);
  const failed = useRef(false);
  const [saveError, setSaveError] = useState(false);

  useEffect(() => {
    if (!ready) return undefined;
    let timer;
    let active = true;
    let latest = null;
    const save = (patch) =>
      saveProgress(courseId, lessonId, patch).catch(() => {
        failed.current = true;
        setSaveError(true);
      });
    const measure = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const fraction = max > 8 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 1;
      return { position: fraction, percent: Math.round(fraction * 100) };
    };
    const flush = () => {
      clearTimeout(timer);
      if (latest) save(latest);
      latest = null;
    };
    const onScroll = () => {
      latest = measure();
      setRead(latest.percent);
      clearTimeout(timer);
      timer = setTimeout(flush, 300);
    };

    get('progress', lessonId).then((record) => {
      if (!active) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (record?.position && !record.completed) window.scrollTo({ top: record.position * max, behavior: 'instant' });
      const now = measure();
      setRead(now.percent);
      // Opening a lesson records it as last accessed.
      save(max > 8 ? {} : now);
      window.addEventListener('scroll', onScroll, { passive: true });
    });
    window.addEventListener('pagehide', flush);
    return () => {
      active = false;
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, [courseId, lessonId, ready]);

  return { read, saveError };
}

export default function Lesson() {
  const { courseId, lessonId } = useParams();
  const course = useCatalog().find((item) => item.id === courseId);
  const index = course?.lessons.findIndex((item) => item.id === lessonId) ?? -1;
  const { online } = useConnection();
  // Retry automatically when a connection returns, but never drop an open lesson.
  const [network, setNetwork] = useState(online);
  const result = useAsync(() => loadLesson(courseId, lessonId), [courseId, lessonId, network]);
  useEffect(() => {
    if (online !== network && !result.data && !result.loading) setNetwork(online);
  }, [online, network, result.data, result.loading]);
  const data = useStores('bookmarks', 'progress');
  const { read, saveError } = useReadingPosition(courseId, lessonId, Boolean(result.data));

  if (index < 0) return <NotFound />;
  if (result.loading) return <Loading label="Opening lesson" />;
  if (result.error) return <ErrorState title="This lesson could not be loaded" message="Check your connection and try again. Downloading the course keeps it available." onRetry={result.retry} />;
  if (!result.data) {
    return <EmptyState title="Not available offline" message={`"${course.lessons[index].title}" has not been downloaded. Reconnect to read it, or download the course for next time.`} to="/downloads" action="View downloads" />;
  }

  const { lesson, source } = result.data;
  const previous = course.lessons[index - 1];
  const next = course.lessons[index + 1];
  const bookmarked = data?.bookmarks?.some((item) => item.lessonId === lessonId);
  const completed = data?.progress?.some((item) => item.lessonId === lessonId && item.completed);
  const contents = [...lesson.sections.map((section) => section.heading), 'Key takeaways'];
  const toc = (
    <ol>
      {contents.map((heading) => (
        <li key={heading}>
          <a
            href={`#${slug(heading)}`}
            onClick={(event) => {
              event.preventDefault();
              document.getElementById(slug(heading))?.scrollIntoView();
            }}
          >
            {heading}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <div className="page reader-layout">
      <div className="read-bar" aria-hidden="true"><span style={{ width: `${read}%` }} /></div>
      <article className="reader">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to={`/courses/${courseId}`}>{course.title}</Link> <span aria-hidden="true">/</span> <span>Lesson {index + 1} of {course.lessons.length}</span>
        </nav>
        <header>
          <h1>{lesson.title}</h1>
          <div className="row between">
            <div className="row meta">
              <span>{lesson.minutes} min read</span>
              <span>{read}% read</span>
              {source === 'device' ? <Tag tone="success" icon={HardDrive}>Saved on device</Tag> : <Tag icon={Cloud}>Reading online, not downloaded</Tag>}
            </div>
            <button
              type="button"
              className="button"
              aria-pressed={bookmarked}
              onClick={() => (bookmarked ? remove('bookmarks', lessonId) : put('bookmarks', { lessonId, courseId, createdAt: Date.now() }))}
            >
              {bookmarked ? <BookmarkCheck size={16} aria-hidden="true" /> : <Bookmark size={16} aria-hidden="true" />}
              {bookmarked ? 'Bookmarked' : 'Bookmark'}
            </button>
          </div>
          {saveError && <p className="hint error-text" role="alert">Your progress could not be saved. Check that browser storage is allowed.</p>}
        </header>

        <p className="objective"><strong>Objective.</strong> {lesson.objective}</p>
        <BukiLessonGuide title={lesson.title} objective={lesson.objective} />
        <details className="toc-mobile">
          <summary>In this lesson</summary>
          {toc}
        </details>

        {lesson.sections.map((section) => (
          <section key={section.heading}>
            <h2 id={slug(section.heading)}>{section.heading}</h2>
            <Blocks blocks={section.blocks} />
          </section>
        ))}

        <section className="takeaways">
          <h2 id="key-takeaways">Key takeaways</h2>
          <ul>{lesson.takeaways.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>

        <div className="row lesson-actions">
          {completed ? (
            <Tag tone="success" icon={CheckCircle2}>Lesson completed</Tag>
          ) : (
            <button type="button" className="button" onClick={() => saveProgress(courseId, lessonId, { completed: true })}>
              <CheckCircle2 size={16} aria-hidden="true" /> Mark as complete
            </button>
          )}
          <Link className="button primary" to="quiz">Take the quiz</Link>
          <Link className="button" to={`/assistant?lesson=${lessonId}`}>
            <MessageSquareText size={16} aria-hidden="true" /> Ask about this lesson
          </Link>
        </div>

        <nav className="pager" aria-label="Lessons">
          {previous ? (
            <Link to={`/courses/${courseId}/lessons/${previous.id}`}><ArrowLeft size={16} aria-hidden="true" /><span><small>Previous</small>{previous.title}</span></Link>
          ) : <span />}
          {next ? (
            <Link to={`/courses/${courseId}/lessons/${next.id}`}><span><small>Next</small>{next.title}</span><ArrowRight size={16} aria-hidden="true" /></Link>
          ) : (
            <Link to={`/courses/${courseId}`}><span><small>End of course</small>Course overview</span><ArrowRight size={16} aria-hidden="true" /></Link>
          )}
        </nav>
      </article>

      <aside className="toc" aria-label="Table of contents">
        <p className="eyebrow">In this lesson</p>
        {toc}
      </aside>
    </div>
  );
}
