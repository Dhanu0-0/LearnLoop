import { useState } from 'react';
import { Check, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';

export default function BukiLessonGuide({ title, objective }) {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState([]);
  const steps = [
    `Read the objective: ${objective}`,
    `Find one example in “${title}”.`,
    'Explain the main idea in one sentence, then try the quiz.',
  ];
  const toggle = (index) => setDone((current) => current.includes(index) ? current.filter((item) => item !== index) : [...current, index]);
  return <aside className={`lesson-buki ${open ? 'is-open' : ''}`} aria-label="Buki lesson guide">
    <img src="/agents/buki.svg" alt="Buki, your study buddy" />
    <div className="lesson-buki-copy"><p className="lesson-buki-kicker"><Sparkles size={13} /> BUKI’S READING PLAN</p>
      <p className="lesson-buki-title">Let’s make this lesson manageable.</p>
      {open && <ol>{steps.map((step, index) => <li key={step}><button type="button" className={done.includes(index) ? 'is-done' : ''} onClick={() => toggle(index)} aria-pressed={done.includes(index)}><span>{done.includes(index) ? <Check size={13} /> : index + 1}</span>{step}</button></li>)}</ol>}
      <button className="lesson-buki-toggle" type="button" onClick={() => setOpen(!open)}>{open ? 'Hide my plan' : 'Show my reading plan'} {open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}</button>
    </div>
  </aside>;
}
