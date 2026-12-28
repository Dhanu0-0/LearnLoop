import { useEffect, useState } from 'react';
import { BookCheck, ClipboardCheck, HardDriveDownload } from 'lucide-react';

function CountUp({ value }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setShown(value);
    let frame;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(Math.max((now - start) / 900, 0), 1);
      setShown(Math.round(value * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return shown;
}

/** Counts taken from stored learner data only. */
export default function Stats({ completed, lessons, quizzes, saved, courses }) {
  const items = [
    [BookCheck, completed, `of ${lessons}`, 'Lessons completed'],
    [ClipboardCheck, quizzes, '', 'Quiz attempts'],
    [HardDriveDownload, saved, `of ${courses}`, 'Courses offline'],
  ];
  return (
    <ul className="stats">
      {items.map(([Icon, value, of, label]) => (
        <li key={label}>
          <Icon size={22} aria-hidden="true" />
          <p><strong><CountUp value={value} /></strong> {of}</p>
          <span>{label}</span>
        </li>
      ))}
    </ul>
  );
}
