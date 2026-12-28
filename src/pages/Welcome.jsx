import { useState } from 'react';
import { ArrowRight, BookOpen, Bot, Timer } from 'lucide-react';
import { Link } from 'react-router-dom';
import Mark from '../components/brand/Mark.jsx';

const agents = [
  { id: 'pomo', name: 'Pomo', role: 'Focus coach', text: 'Keep a steady rhythm with focused study sessions.', icon: Timer, color: 'sun' },
  { id: 'buki', name: 'Buki', role: 'Study buddy', text: 'Find your next lesson and build a learning habit.', icon: BookOpen, color: 'violet' },
  { id: 'byte', name: 'Byte', role: 'AI assistant', text: 'Get help turning questions into clear next steps.', icon: Bot, color: 'blue' },
];

function initialAgent() {
  try {
    const saved = sessionStorage.getItem('learnloop-agent');
    return agents.some((agent) => agent.id === saved) ? saved : 'buki';
  } catch { return 'buki'; }
}

export default function Welcome() {
  const [selected, setSelected] = useState(initialAgent);
  const choose = (id) => {
    setSelected(id);
    try { sessionStorage.setItem('learnloop-agent', id); } catch { /* session storage can be unavailable */ }
  };

  return (
    <div className="welcome-page">
      <section className="welcome-hero" aria-labelledby="welcome-title">
        <div className="welcome-topline"><Link to="/" className="welcome-brand"><Mark size={30} /><span>Learn<b>Loop</b></span></Link><span className="welcome-online"><i /> Your learning space</span></div>
        <div className="welcome-copy">
          <p className="welcome-kicker"><span /> MAKE ROOM TO GROW</p>
          <h1 id="welcome-title">Small lessons.<br /><em>Big momentum.</em></h1>
          <p className="welcome-description">A calmer way to learn something useful every day. Pick a companion, choose a course, and keep your progress close.</p>
          <div className="welcome-actions"><a className="welcome-secondary" href="#choose-companion">Meet your companions <ArrowRight size={16} /></a><span>Learn at your pace, online or offline</span></div>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <div className="art-glow" />
          <div className="art-ring art-ring-one" /><div className="art-ring art-ring-two" />
          <img className="art-agent art-agent-pomo" src="/agents/pomo.svg" alt="" />
          <img className="art-agent art-agent-buki" src="/agents/buki.svg" alt="" />
          <img className="art-agent art-agent-byte" src="/agents/byte.svg" alt="" />
          <span className="art-caption">YOUR STUDY CREW</span>
        </div>
        <div className="welcome-bottom"><span>LEARNLOOP · YOUR SPACE TO KEEP GOING</span><span>01 — START HERE</span></div>
      </section>

      <section className="companion-section" id="choose-companion" aria-labelledby="companion-title">
        <div className="companion-heading"><div><p className="eyebrow">A LITTLE HELP GOES A LONG WAY</p><h2 id="companion-title">Choose your study companion</h2><p className="muted">Pick who you want beside you. You can change this any time.</p></div><span className="companion-count">01 <i /> 03</span></div>
        <div className="agent-grid" role="radiogroup" aria-label="Choose your study companion">
          {agents.map(({ id, name, role, text, icon: Icon, color }) => (
            <button key={id} type="button" className={`agent-card agent-${color} ${selected === id ? 'is-selected' : ''}`} role="radio" aria-checked={selected === id} onClick={() => choose(id)}>
              <span className="agent-card-top"><span className="agent-role"><Icon size={14} /> {role}</span><span className="agent-check" aria-hidden="true">{selected === id ? '✓' : '+'}</span></span>
              <img src={`/agents/${id}.svg`} alt="" className="agent-avatar" />
              <span className="agent-card-name">{name}</span><span className="agent-card-text">{text}</span>
            </button>
          ))}
        </div>
        <div className="companion-launch"><p><strong>{agents.find((agent) => agent.id === selected)?.name}</strong> is ready when you are.</p><Link className="welcome-launch" to="/dashboard">Load my dashboard <ArrowRight size={18} /></Link></div>
      </section>
      <footer className="welcome-footer"><span><Mark size={22} /> LearnLoop</span><span>Made for learning that fits your life.</span><Link to="/explore">Browse courses <ArrowRight size={14} /></Link></footer>
    </div>
  );
}
