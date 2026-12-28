import { useId } from 'react';

/** The LearnLoop mark: one continuous loop with a learner's dot. */
export default function Mark({ size = 32 }) {
  const fill = useId(); // unique per copy: a gradient inside a hidden logo does not paint
  return (
    <svg className="mark" width={size} height={size} viewBox="0 0 512 512" aria-hidden="true">
      <defs>
        <linearGradient id={fill} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6d55f0" />
          <stop offset="1" stopColor="#35248f" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="128" fill={`url(#${fill})`} />
      <path className="mark-loop" pathLength="1" d="M256 256C214 196 184 176 148 176a80 80 0 1 0 0 160c36 0 66-20 108-80s72-80 108-80a80 80 0 1 1 0 160c-36 0-66-20-108-80" fill="none" stroke="#fff" strokeWidth="40" strokeLinecap="round" />
      <circle className="mark-dot" cx="256" cy="256" r="26" fill="#8ff0dc" />
    </svg>
  );
}
