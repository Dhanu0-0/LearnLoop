import { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, Bot, RotateCcw, Timer } from 'lucide-react';
import { Link } from 'react-router-dom';

const agents = [
  { id: 'pomo', name: 'Pomo', role: 'Focus coach', icon: Timer },
  { id: 'buki', name: 'Buki', role: 'Study buddy', icon: BookOpen },
  { id: 'byte', name: 'Byte', role: 'AI assistant', icon: Bot },
];
const messages = {
  pomo: 'Let’s make space for one focused session. Start a 25 minute timer when you’re ready.',
  buki: 'Pick one small lesson. A little progress today makes tomorrow easier.',
  byte: 'Bring a question to the AI Assistant and we’ll work through it together.',
};
function readAgent() { try { const value = sessionStorage.getItem('learnloop-agent'); return agents.some((item) => item.id === value) ? value : 'buki'; } catch { return 'buki'; } }
function format(seconds) { return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`; }

export default function StudyCrew() {
  const [selected, setSelected] = useState(readAgent);
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running || selected !== 'pomo') return undefined;
    const timer = window.setInterval(() => setSeconds((remaining) => {
      if (remaining <= 1) { window.clearInterval(timer); setRunning(false); return 0; }
      return remaining - 1;
    }), 1000);
    return () => window.clearInterval(timer);
  }, [running, selected]);
  const choose = (id) => { setSelected(id); setRunning(false); try { sessionStorage.setItem('learnloop-agent', id); } catch { /* optional */ } };
  const active = agents.find((agent) => agent.id === selected);
  return <section className="crew-panel" aria-labelledby="crew-title">
    <div className="crew-panel-head"><div><p className="eyebrow">HERE WHEN YOU NEED A HAND</p><h2 id="crew-title">Your study crew</h2></div><span className="crew-live"><i /> READY</span></div>
    <div className={`crew-stage crew-stage-${selected}`}><div className="crew-stage-glow" /><img src={`/agents/${selected}.svg`} alt={`${active.name}, ${active.role}`} className="crew-avatar" /><div className="crew-message"><span>{active.role}</span><p aria-live="polite">{messages[selected]}</p></div></div>
    <div className="crew-choices" role="radiogroup" aria-label="Choose a study companion">{agents.map(({ id, name, role, icon: Icon }) => <button type="button" key={id} className={`crew-choice ${selected === id ? 'active' : ''}`} role="radio" aria-checked={selected === id} onClick={() => choose(id)}><Icon size={15} /><span>{name}</span><small>{role}</small></button>)}</div>
    {selected === 'pomo' ? <div className="crew-action"><span className={`focus-clock ${running ? 'ticking' : ''}`} aria-live="off">{format(seconds)}</span><button type="button" className="crew-action-button" onClick={() => { if (!seconds) setSeconds(25 * 60); setRunning(!running); }}>{running ? 'Pause focus' : seconds === 0 ? 'Start again' : 'Start focus'} <ArrowRight size={16} /></button><button type="button" className="crew-reset" aria-label="Reset focus timer" onClick={() => { setRunning(false); setSeconds(25 * 60); }}><RotateCcw size={15} /></button></div> : <div className="crew-action"><span className="crew-action-hint">{selected === 'buki' ? 'Find your next short lesson' : 'Ask a question and learn more'}</span><Link className="crew-action-button" to={selected === 'buki' ? '/explore' : '/assistant'}>{selected === 'buki' ? 'Browse courses' : 'Ask Byte'} <ArrowRight size={16} /></Link></div>}
  </section>;
}
