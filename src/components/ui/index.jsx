import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, LoaderCircle } from 'lucide-react';
import Mark from '../brand/Mark.jsx';

export function PageHeader({ title, description, children }) {
  return (
    <header className="page-header">
      <div>
        <h1>{title}</h1>
        {description && <p className="muted">{description}</p>}
      </div>
      {children}
    </header>
  );
}

export function Loading({ label = 'Loading', fullScreen = false }) {
  if (fullScreen) return (
    <main className="startup-screen" aria-live="polite">
      <div className="startup-halo startup-halo-a" aria-hidden="true" /><div className="startup-halo startup-halo-b" aria-hidden="true" />
      <div className="startup-card">
        <div className="startup-mascots" aria-hidden="true"><img src="/agents/pomo.svg" alt="" /><img src="/agents/buki.svg" alt="" /><img src="/agents/byte.svg" alt="" /></div>
        <div className="startup-brand"><Mark size={42} /><h1>LearnLoop</h1></div>
        <p>{label}</p>
        <div className="startup-progress" role="presentation"><span /></div>
        <span className="startup-caption">ONE MOMENT · YOUR NEXT STEP IS LOADING</span>
      </div>
    </main>
  );
  return <p className="loading" role="status"><LoaderCircle size={18} className="spin" aria-hidden="true" />{label}</p>;
}

export function EmptyState({ title, message, to, action }) {
  return (
    <div className="empty">
      <h2>{title}</h2>
      {message && <p className="muted">{message}</p>}
      {to && <Link className="button" to={to}>{action}</Link>}
    </div>
  );
}

export function ErrorState({ title, message, onRetry }) {
  return (
    <div className="empty" role="alert">
      <AlertTriangle size={22} className="error-text" aria-hidden="true" />
      <h2>{title}</h2>
      <p className="muted">{message}</p>
      {onRetry && <button type="button" className="button" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export function Progress({ value, label }) {
  return (
    <div className="progress">
      <progress max="100" value={value} aria-label={label} />
      <span>{value}%</span>
    </div>
  );
}

export function Tag({ tone = 'neutral', icon: Icon, children }) {
  return (
    <span className={`tag tag-${tone}`}>
      {Icon && <Icon size={13} aria-hidden="true" />}
      {children}
    </span>
  );
}

export function ConfirmDialog({ open, title, message, confirmLabel, onConfirm, onCancel }) {
  const ref = useRef(null);
  useEffect(() => {
    if (open && !ref.current.open) ref.current.showModal();
    if (!open && ref.current.open) ref.current.close();
  }, [open]);
  return (
    <dialog ref={ref} className="dialog" onClose={onCancel} aria-labelledby="dialog-title">
      <h2 id="dialog-title">{title}</h2>
      <p>{message}</p>
      <div className="row end">
        <button type="button" className="button" onClick={onCancel}>Cancel</button>
        <button type="button" className="button danger" onClick={onConfirm}>{confirmLabel}</button>
      </div>
    </dialog>
  );
}
