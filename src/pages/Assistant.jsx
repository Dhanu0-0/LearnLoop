import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Save, Send, Sparkle, Trash2 } from 'lucide-react';
import { useCatalog } from '../app/App.jsx';
import { useAsync, useConnection, useStores } from '../hooks/index.js';
import { aiStatus, askAI } from '../services/ai.js';
import { put, remove } from '../services/database.js';
import { formatDate } from '../lib/learning.js';
import Answer from '../components/assistant/Answer.jsx';
import { Loading, PageHeader } from '../components/ui/index.jsx';

const ACTIONS = [
  ['simplify', 'Explain simply'],
  ['summarize', 'Summarise'],
  ['terms', 'Explain terms'],
  ['quiz', 'Revision questions'],
  ['revision', 'Revision notes'],
];

export default function Assistant() {
  const courses = useCatalog();
  const [params, setParams] = useSearchParams();
  const lessons = courses.flatMap((course) => course.lessons.map((lesson) => ({ ...lesson, course })));
  const lesson = lessons.find((item) => item.id === params.get('lesson')) ?? lessons[0];
  const { online } = useConnection();
  const status = useAsync(() => (online ? aiStatus() : Promise.resolve(null)), [online]);
  const data = useStores('notes');
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState('');
  const [busy, setBusy] = useState(false);

  const unconfigured = online && !status.loading && !status.data?.configured;
  const disabled = !online || busy || status.loading || unconfigured;
  const notes = (data?.notes ?? []).filter((note) => note.lessonId === lesson.id).reverse();

  const run = async (action, label, text = '') => {
    const id = Date.now();
    const target = lesson;
    setBusy(true);
    setMessages((list) => [...list, { id, lessonId: target.id, label, action, question: text }]);
    const patch = (values) => setMessages((list) => list.map((item) => (item.id === id ? { ...item, ...values } : item)));
    try {
      const reply = await askAI({ action, lessonId: target.id, question: text });
      patch({ reply, error: '' });
    } catch (error) {
      patch({ error: error.message });
    } finally {
      setBusy(false);
    }
  };

  const save = async (message) => {
    await put('notes', { lessonId: message.lessonId, label: message.label, reply: message.reply, createdAt: Date.now() });
    setMessages((list) => list.map((item) => (item.id === message.id ? { ...item, saved: true } : item)));
  };

  return (
    <div className="page narrow">
      <PageHeader title="AI study assistant" description="Answers are based on the lesson you choose. Each request is independent." />

      <label className="select wide">
        <span>Lesson</span>
        <select value={lesson.id} onChange={(event) => setParams({ lesson: event.target.value }, { replace: true })}>
          {courses.map((course) => (
            <optgroup key={course.id} label={course.title}>
              {course.lessons.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
            </optgroup>
          ))}
        </select>
      </label>
      <p className="meta"><Link to={`/courses/${lesson.course.id}/lessons/${lesson.id}`}>Open this lesson</Link></p>

      {!online && <p className="notice">The assistant needs an internet connection. Answers you saved earlier are shown below.</p>}
      {unconfigured && (
        <p className="notice">
          {status.error ? 'The assistant service could not be reached on this server.' : 'The assistant is not set up yet: the site owner needs to add a GEMINI_API_KEY.'}{' '}
          <button type="button" className="link-button" onClick={status.retry}>Check again</button>
        </p>
      )}

      <section className="byte-assistant-coach" aria-label="Byte prompt ideas">
        <img src="/agents/byte.svg" alt="Byte, your AI study assistant" />
        <div><p className="byte-assistant-kicker">BYTE’S QUICK START</p><h2>Choose a question to get started.</h2><p>Byte will add it to the question box below. You can edit it before sending.</p>
          <div className="byte-assistant-prompts">
            {[
              `Explain “${lesson.title}” in simple words.`,
              `Give me one practice question about “${lesson.title}”.`,
              `What are the three most important ideas in “${lesson.title}”?`,
            ].map((prompt) => <button type="button" key={prompt} onClick={() => { setQuestion(prompt); document.getElementById('question')?.focus(); }}>{prompt.startsWith('Explain') ? 'Explain simply' : prompt.startsWith('Give') ? 'Practice question' : 'Key ideas'}</button>)}
          </div>
        </div>
      </section>

      <div className="row actions" role="group" aria-label="Quick actions">
        {ACTIONS.map(([action, label]) => (
          <button key={action} type="button" className="button" disabled={disabled} onClick={() => run(action, label)}>{label}</button>
        ))}
      </div>

      <ol className="conversation" aria-live="polite">
        {messages.filter((message) => message.lessonId === lesson.id).map((message) => (
          <li key={message.id}>
            <p className="request">{message.question || message.label}</p>
            {!message.reply && !message.error && <Loading label="Waiting for the AI response" />}
            {message.error && (
              <p className="notice error-text" role="alert">
                {message.error}{' '}
                <button type="button" className="link-button" disabled={disabled} onClick={() => run(message.action, message.label, message.question)}>Retry</button>
              </p>
            )}
            {message.reply && (
              <div className="response">
                <p className="ai-label"><Sparkle size={14} aria-hidden="true" /> AI-generated · may contain mistakes, check it against the lesson</p>
                <Answer reply={message.reply} />
                <button type="button" className="button" disabled={message.saved} onClick={() => save(message)}>
                  <Save size={15} aria-hidden="true" /> {message.saved ? 'Saved' : 'Save for offline'}
                </button>
              </div>
            )}
          </li>
        ))}
      </ol>

      <form
        className="ask"
        onSubmit={(event) => {
          event.preventDefault();
          const text = question.trim();
          if (!text || disabled) return;
          setQuestion('');
          run('ask', 'Question', text);
        }}
      >
        <label htmlFor="question">Ask about this lesson</label>
        <div>
          <input id="question" value={question} maxLength={500} onChange={(event) => setQuestion(event.target.value)} disabled={!online || unconfigured} />
          <button type="submit" className="button primary" disabled={disabled || !question.trim()}>
            <Send size={15} aria-hidden="true" /> Ask
          </button>
        </div>
        <p className="hint">Your question and the lesson name are sent to Google Gemini. Do not include personal information.</p>
      </form>

      {notes.length > 0 && (
        <section>
          <h2>Saved for this lesson</h2>
          <ul className="notes">
            {notes.map((note) => (
              <li key={note.id}>
                <details>
                  <summary>{note.label} <span className="meta">{formatDate(note.createdAt)}</span></summary>
                  <p className="ai-label"><Sparkle size={14} aria-hidden="true" /> AI-generated</p>
                  <Answer reply={note.reply} />
                  <button type="button" className="button" onClick={() => remove('notes', note.id)}>
                    <Trash2 size={15} aria-hidden="true" /> Delete
                  </button>
                </details>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
