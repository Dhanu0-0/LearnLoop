import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCatalog } from '../app/App.jsx';
import { useStores } from '../hooks/index.js';
import { useServiceWorker } from '../hooks/useServiceWorker.js';
import { formatBytes, formatDate } from '../lib/learning.js';
import DownloadControl, { AvailabilityTag } from '../components/course/DownloadControl.jsx';
import { Loading, PageHeader } from '../components/ui/index.jsx';

export function useStorageEstimate(dependency) {
  const [estimate, setEstimate] = useState(null);
  useEffect(() => {
    navigator.storage?.estimate?.().then(setEstimate, () => setEstimate(null));
  }, [dependency]);
  return estimate;
}

export default function Downloads() {
  const courses = useCatalog();
  const data = useStores('downloads');
  const estimate = useStorageEstimate(data);
  const { offlineReady, supported } = useServiceWorker();
  if (!data) return <Loading />;
  if (data.error) throw data.error;

  const record = (id) => data.downloads.find((item) => item.courseId === id);
  const mine = courses.filter((course) => record(course.id));
  const others = courses.filter((course) => !record(course.id));
  const total = data.downloads.reduce((sum, item) => sum + (item.hasCopy ? item.bytes || 0 : 0), 0);

  const table = (list) => (
    <ul className="files">
      {list.map((course) => {
        const item = record(course.id);
        return (
          <li key={course.id}>
            <div>
              <Link to={`/courses/${course.id}`}>{course.title}</Link>
              <p className="meta">
                {course.lessonCount} lessons · {formatBytes(item?.hasCopy ? item.bytes : course.bytes)}
                {item?.updatedAt && ` · last updated ${formatDate(item.updatedAt)}`}
              </p>
            </div>
            <AvailabilityTag record={item} />
            <DownloadControl course={course} record={item} />
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="page">
      <PageHeader title="Downloads" description="Courses stored on this device can be read and quizzed without a connection." />

      <dl className="storage">
        <div><dt>Course content</dt><dd>{formatBytes(total)}</dd></div>
        <div><dt>All LearnLoop storage (browser estimate)</dt><dd>{estimate ? formatBytes(estimate.usage) : 'Not reported'}</dd></div>
        <div><dt>Browser allowance</dt><dd>{estimate ? formatBytes(estimate.quota) : 'Not reported'}</dd></div>
        <div><dt>App available offline</dt><dd>{!supported ? 'Not in this mode' : offlineReady ? 'Yes' : 'Preparing'}</dd></div>
      </dl>

      <section>
        <h2>On this device</h2>
        {mine.length ? table(mine) : <p className="muted">Nothing downloaded yet.</p>}
      </section>
      {others.length > 0 && (
        <section>
          <h2>Not downloaded</h2>
          {table(others)}
        </section>
      )}
    </div>
  );
}
