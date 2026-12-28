import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, X } from 'lucide-react';
import { useCatalog } from '../app/App.jsx';
import { useAsync } from '../hooks/index.js';
import { loadLesson } from '../services/offline.js';
import { saveAttempt, saveProgress } from '../services/progress.js';
import { db, get, put, remove } from '../services/database.js';
import { scoreQuiz } from '../lib/learning.js';
import { EmptyState, ErrorState, Loading } from '../components/ui/index.jsx';
import NotFound from './NotFound.jsx';

async function loadQuiz(courseId, lessonId) {
  const [result, draft, attempts] = await Promise.all([
    loadLesson(courseId, lessonId),
    get('drafts', lessonId),
    db().then((database) => database.getAllFromIndex('attempts', 'lessonId', lessonId)),
  ]);
  return result && { ...result, draft, last: attempts.at(-1) };
}

export default function Quiz() {
  const { courseId, lessonId } = useParams();
  const meta = useCatalog().find((c) => c.id === courseId)?.lessons.find((l) => l.id === lessonId);
  const result = useAsync(() => loadQuiz(courseId, lessonId), [courseId, lessonId]);
  const [state, setState] = useState(null); // { answers, index, submitted }
  const [error, setError] = useState('');

  useEffect(() => {
    if (!result.data) return;
    const { draft, last } = result.data;
    if (draft) setState({ answers: draft.answers, index: draft.index, submitted: false });
    else if (last) setState({ answers: last.answers, index: 0, submitted: true });
    else setState(null);
  }, [result.data]);

  if (!meta) return <NotFound />;
  if (result.loading) return <Loading label="Opening quiz" />;
  if (result.error) return <ErrorState title="The quiz could not be loaded" message="Check your connection and try again." onRetry={result.retry} />;
  if (!result.data) return <EmptyState title="Quiz not available offline" message="Download the course while connected to take its quizzes offline." to="/downloads" action="View downloads" />;

  const questions = result.data.lesson.quiz;
  const lessonUrl = `/courses/${courseId}/lessons/${lessonId}`;
  const failed = () => setError('Your answer could not be saved on this device.');

  // Every selection is written immediately so a refresh never loses work.
  const update = (answers, index) => {
    setState({ answers, index, submitted: false });
    put('drafts', { lessonId, answers, index }).catch(failed);
    saveProgress(courseId, lessonId).catch(failed);
  };

  const submit = async () => {
    const score = scoreQuiz(questions, state.answers);
    try {
      await saveAttempt({
        lessonId,
        courseId,
        answers: state.answers,
        ...score,
        items: questions.map((q, i) => ({ question: i, selected: state.answers[i], isCorrect: state.answers[i] === q.answer })),
      });
      await remove('drafts', lessonId);
      await saveProgress(courseId, lessonId);
    } catch {
      failed();
    }
    setState({ ...state, submitted: true });
    window.scrollTo(0, 0);
  };

  const header = (
    <>
      <nav className="breadcrumb" aria-label="Breadcrumb"><Link to={lessonUrl}>{meta.title}</Link> <span aria-hidden="true">/</span> <span>Quiz</span></nav>
      <h1>Quiz: {meta.title}</h1>
      {error && <p className="error-text" role="alert">{error}</p>}
    </>
  );

  if (!state) {
    return (
      <div className="page quiz">
        {header}
        <p>{questions.length} questions. Answers are saved as you choose them, and you see explanations after submitting.</p>
        <button type="button" className="button primary" onClick={() => update([], 0)}>Start quiz</button>
      </div>
    );
  }

  if (state.submitted) {
    const score = scoreQuiz(questions, state.answers);
    return (
      <div className="page quiz">
        {header}
        <p className="score" role="status">You scored <strong>{score.correct} of {score.total}</strong> ({score.percent}%). Saved on this device.</p>
        <ol className="review">
          {questions.map((question, i) => {
            const right = state.answers[i] === question.answer;
            return (
              <li key={question.q}>
                <h2>{question.q}</h2>
                <p className={right ? 'success-text' : 'error-text'}>
                  {right ? <Check size={16} aria-hidden="true" /> : <X size={16} aria-hidden="true" />} {right ? 'Correct' : 'Incorrect'}. You chose: {question.options[state.answers[i]]}
                </p>
                {!right && <p>Correct answer: <strong>{question.options[question.answer]}</strong></p>}
                <p className="muted">{question.why}</p>
              </li>
            );
          })}
        </ol>
        <div className="row">
          <button type="button" className="button" onClick={() => update([], 0)}>Retake quiz</button>
          <Link className="button primary" to={lessonUrl}>Back to lesson</Link>
        </div>
      </div>
    );
  }

  const { index, answers } = state;
  const question = questions[index];
  const answered = questions.filter((_, i) => answers[i] !== undefined && answers[i] !== null).length;
  const last = index === questions.length - 1;

  return (
    <div className="page quiz">
      {header}
      <div className="quiz-progress">
        <span>Question {index + 1} of {questions.length}</span>
        <span>{answered} answered</span>
        <progress max={questions.length} value={answered} aria-label="Questions answered" />
      </div>
      <fieldset>
        <legend>{question.q}</legend>
        {question.options.map((option, choice) => (
          <label key={option} className={`option ${answers[index] === choice ? 'selected' : ''}`}>
            <input
              type="radio"
              name={`question-${index}`}
              checked={answers[index] === choice}
              onChange={() => {
                const next = questions.map((_, i) => answers[i] ?? null);
                next[index] = choice;
                update(next, index);
              }}
            />
            <span>{option}</span>
          </label>
        ))}
      </fieldset>
      <div className="row between">
        <button type="button" className="button" disabled={index === 0} onClick={() => update(answers, index - 1)}>Previous</button>
        {last ? (
          <button type="button" className="button primary" disabled={answered < questions.length} onClick={submit}>Submit answers</button>
        ) : (
          <button type="button" className="button primary" onClick={() => update(answers, index + 1)}>Next question</button>
        )}
      </div>
      {last && answered < questions.length && <p className="hint">Answer every question to submit.</p>}
    </div>
  );
}
