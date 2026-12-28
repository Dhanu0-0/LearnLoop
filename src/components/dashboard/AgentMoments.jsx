import { useState } from 'react';
import { ArrowRight, Check, Lightbulb, MessageCircle, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import Reveal from '../ui/Reveal.jsx';

const byteReplies = {
  stuck: 'Shrink the task until it feels easy to begin. Open one lesson, read one heading, and write down one question.',
  revise: 'Try retrieval first: close your notes, explain the idea in your own words, then check what you missed.',
  next: 'Choose one short lesson from Explore Courses, then finish its quick quiz while the idea is fresh.',
};

export default function AgentMoments() {
  const [practice, setPractice] = useState('idle');
  const [reply, setReply] = useState('');
  return <section className="agent-moments" aria-label="Study crew learning moments">
    <Reveal className="agent-reveal" delay={60}>
      <article className="learning-moment buki-moment">
        <div className="moment-art"><img src="/agents/buki.svg" alt="Buki, your study buddy" /></div>
        <div className="moment-content">
          <p className="moment-kicker"><span className="moment-dot buki-dot" /> BUKI · A 30 SECOND LESSON</p>
          <h2>A variable is a label for a value.</h2>
          <p>Think of it like a name tag on a box. The name helps you find what you stored inside.</p>
          <pre className="moment-code"><code>score = 10</code></pre>
          <button className="moment-button buki-button" type="button" onClick={() => setPractice(practice === 'idle' ? 'question' : 'idle')}>
            {practice === 'idle' ? 'Try Buki’s quick check' : 'Hide quick check'} <ArrowRight size={16} />
          </button>
          {practice !== 'idle' && <div className="buki-question" aria-live="polite">
            <strong>In this example, what value is stored in <code>score</code>?</strong>
            <div className="answer-picks">{['5', '10', 'score'].map((answer) => <button type="button" key={answer} onClick={() => setPractice(answer === '10' ? 'correct' : 'retry')}>{answer}</button>)}</div>
            {practice === 'correct' && <p className="practice-feedback is-correct"><Check size={15} /> Exactly. The value on the right is 10.</p>}
            {practice === 'retry' && <p className="practice-feedback">Look to the right of the equals sign and try again.</p>}
          </div>}
        </div>
      </article>
    </Reveal>
    <Reveal className="agent-reveal" delay={140}>
      <article className="learning-moment byte-moment">
        <div className="moment-content">
          <p className="moment-kicker"><span className="moment-dot byte-dot" /> BYTE · YOUR STUDY COACH</p>
          <h2>Need a nudge? Pick a question.</h2>
          <p>Byte shares a small next step you can use right away.</p>
          <div className="byte-prompts">
            <button type="button" onClick={() => setReply(byteReplies.stuck)}>I’m stuck</button>
            <button type="button" onClick={() => setReply(byteReplies.revise)}>Help me revise</button>
            <button type="button" onClick={() => setReply(byteReplies.next)}>What next?</button>
          </div>
          {reply && <p className="byte-reply" aria-live="polite"><img src="/agents/byte.svg" alt="" />{reply}</p>}
          <Link className="moment-link" to="/assistant">Open the AI study assistant <ArrowRight size={15} /></Link>
        </div>
        <div className="moment-art byte-art"><img src="/agents/byte.svg" alt="Byte, your AI assistant" /></div>
      </article>
    </Reveal>
  </section>;
}
