import { useState } from 'react';
import { AlertTriangle, CheckCircle2, CloudOff, Download, RefreshCw, Trash2 } from 'lucide-react';
import { ConfirmDialog, Progress, Tag } from '../ui/index.jsx';
import { useConnection, useDownloads } from '../../hooks/index.js';
import { downloadCourse, removeCourse } from '../../services/offline.js';

export function AvailabilityTag({ record }) {
  const { online } = useConnection();
  if (record?.status === 'complete' || record?.hasCopy) return <Tag tone="success" icon={CheckCircle2}>Available offline</Tag>;
  if (record?.status === 'downloading') return <Tag tone="accent" icon={Download}>Downloading</Tag>;
  if (record?.status === 'failed') return <Tag tone="error" icon={AlertTriangle}>Download failed</Tag>;
  return online ? <Tag icon={CloudOff}>Not downloaded</Tag> : <Tag tone="warning" icon={CloudOff}>Unavailable offline</Tag>;
}

/** Download, update, retry and remove actions for one course. */
export default function DownloadControl({ course, record, removable = true }) {
  const { online } = useConnection();
  const active = useDownloads();
  const [error, setError] = useState('');
  const [confirming, setConfirming] = useState(false);
  const downloading = active.has(course.id);
  const stored = record?.status === 'complete' || record?.hasCopy;
  const outdated = record?.status === 'complete' && record.version < course.version;
  const failed = record?.status === 'failed';

  const start = () => {
    setError('');
    downloadCourse(course).catch((reason) => setError(reason.message));
  };

  if (downloading) {
    return (
      <div className="download-control" role="status">
        <span>Downloading</span>
        <Progress value={Math.round(active.get(course.id) * 100)} label={`Downloading ${course.title}`} />
      </div>
    );
  }

  return (
    <div className="download-control">
      <div className="row">
        {(!stored || failed || outdated) && (
          <button type="button" className="button primary" onClick={start} disabled={!online}>
            {failed || outdated ? <RefreshCw size={16} aria-hidden="true" /> : <Download size={16} aria-hidden="true" />}
            {failed ? 'Retry download' : outdated ? 'Update download' : 'Download course'}
          </button>
        )}
        {stored && removable && (
          <button type="button" className="button" onClick={() => setConfirming(true)}>
            <Trash2 size={16} aria-hidden="true" /> Remove download
          </button>
        )}
      </div>
      {!online && !stored && <p className="hint">Connect to the internet to download.</p>}
      {(error || (failed && record.error)) && <p className="hint error-text" role="alert">{error || record.error}</p>}
      <ConfirmDialog
        open={confirming}
        title="Remove this download?"
        message={`The lessons and quizzes of "${course.title}" will be deleted from this device. Your progress and quiz scores are kept.`}
        confirmLabel="Remove download"
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          removeCourse(course.id).catch((reason) => setError(reason.message));
        }}
      />
    </div>
  );
}
