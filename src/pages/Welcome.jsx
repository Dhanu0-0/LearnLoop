import { ArrowRight, BookOpenCheck, Download, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import Mark from '../components/brand/Mark.jsx';

export default function Welcome() {
  return (
    <main className="public-home">
      <section className="public-hero" aria-labelledby="public-title">
        <div className="public-grid" aria-hidden="true" />
        <header className="public-nav"><Link to="/" className="public-brand"><Mark size={36} /><span>Learn<b>Loop</b></span></Link><span className="public-promise"><i /> YOUR NEXT CHAPTER STARTS HERE</span></header>
        <div className="public-hero-main">
          <div className="public-copy"><p className="public-eyebrow"><Sparkles size={15} /> LEARN AT YOUR OWN PACE</p><h1 id="public-title">Small lessons.<br /><span>Big momentum.</span></h1><p className="public-lead">Build skills one clear step at a time. Follow a course, keep your progress, and get help when you need it.</p><Link className="public-login" to="/login">Log in to dashboard <ArrowRight size={19} /></Link><p className="public-login-note">Your learning space is ready when you are.</p></div>
          <div className="public-crew" aria-label="Meet your study companions"><div className="crew-light" /><div className="crew-orbit crew-orbit-a" /><div className="crew-orbit crew-orbit-b" /><div className="public-mascot public-pomo"><img src="/agents/pomo.svg" alt="Pomo, your focus coach" /><span>Pomo <small>FOCUS</small></span></div><div className="public-mascot public-buki"><img src="/agents/buki.svg" alt="Buki, your study buddy" /><span>Buki <small>STUDY</small></span></div><div className="public-mascot public-byte"><img src="/agents/byte.svg" alt="Byte, your AI assistant" /><span>Byte <small>ASSIST</small></span></div><div className="crew-note"><span className="crew-note-dot" /> YOUR STUDY CREW</div></div>
        </div>
        <div className="public-foot"><span>LEARNLOOP · YOUR SPACE TO KEEP GOING</span><span>01 — START HERE</span></div>
      </section>
      <section className="public-benefits" aria-label="LearnLoop features"><div><BookOpenCheck size={20} /><span><b>Short, useful courses</b><small>Clear lessons and quick quizzes</small></span></div><div><Download size={20} /><span><b>Keep learning offline</b><small>Your progress stays on this device</small></span></div><p>Less overwhelm.<br /><strong>More forward motion.</strong></p></section>
      <footer className="public-footer"><span>© LearnLoop</span><span>Built for steady progress.</span><Link to="/login">Log in <ArrowRight size={14} /></Link></footer>
    </main>
  );
}
