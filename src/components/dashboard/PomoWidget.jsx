import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, Timer, X } from 'lucide-react';

const presets = [{ label: '15 min', seconds: 15 * 60 }, { label: '25 min', seconds: 25 * 60 }, { label: '45 min', seconds: 45 * 60 }, { label: '5 min break', seconds: 5 * 60 }];
const clock = (seconds) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

export default function PomoWidget() {
  const [open, setOpen] = useState(false);
  const [duration, setDuration] = useState(presets[1].seconds);
  const [seconds, setSeconds] = useState(presets[1].seconds);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return undefined;
    const timer = window.setInterval(() => setSeconds((left) => {
      if (left <= 1) { window.clearInterval(timer); setRunning(false); return 0; }
      return left - 1;
    }), 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  const choosePreset = (value) => { setDuration(value); setSeconds(value); setRunning(false); };
  const reset = () => { setRunning(false); setSeconds(duration); };
  const progress = duration ? (duration - seconds) / duration : 0;
  return <div className={`pomo-dock ${open ? 'is-open' : ''}`}>
    {open && <section className="pomo-panel" id="pomo-panel" aria-label="Pomo focus timer">
      <header className="pomo-panel-head"><div className="pomo-identity"><img src="/agents/pomo.svg" alt="" /><span><strong>Pomo</strong><small>Your focus coach</small></span></div><button type="button" className="pomo-close" onClick={() => setOpen(false)} aria-label="Close Pomo timer"><X size={17} /></button></header>
      <p className="pomo-tip">One small focus session is a great place to start.</p>
      <div className="pomo-clock-wrap"><svg viewBox="0 0 120 120" aria-hidden="true"><circle className="pomo-clock-track" cx="60" cy="60" r="51" /><circle className="pomo-clock-progress" cx="60" cy="60" r="51" strokeDasharray={`${Math.max(0.1, progress * 320.44)} 320.44`} /></svg><strong aria-live="off">{clock(seconds)}</strong></div>
      <div className="pomo-presets" aria-label="Timer length">{presets.map((preset) => <button type="button" key={preset.label} className={duration === preset.seconds ? 'active' : ''} onClick={() => choosePreset(preset.seconds)}>{preset.label}</button>)}</div>
      <div className="pomo-controls"><button type="button" className="pomo-start" onClick={() => { if (seconds === 0) setSeconds(duration); setRunning(!running); }}>{running ? <><Pause size={16} /> Pause</> : <><Play size={16} /> {seconds === 0 ? 'Start again' : 'Start focus'}</>}</button><button type="button" className="pomo-reset" onClick={reset} aria-label="Reset timer"><RotateCcw size={16} /></button></div>
      <p className="pomo-hint">Stay here or keep browsing. Pomo will keep time.</p>
    </section>}
    <button type="button" className="pomo-launcher" aria-expanded={open} aria-controls="pomo-panel" onClick={() => setOpen(!open)}><span className="pomo-launcher-art"><img src="/agents/pomo.svg" alt="" /></span><span><strong>{running ? clock(seconds) : 'Focus with Pomo'}</strong><small>{running ? 'Timer running' : 'Open focus timer'}</small></span><Timer size={19} aria-hidden="true" /></button>
  </div>;
}
