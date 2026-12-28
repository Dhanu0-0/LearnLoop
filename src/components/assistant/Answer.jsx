/** Renders model output as inert text; fenced code gets a code block. */
export default function Answer({ reply }) {
  if (reply.questions) {
    return (
      <ol>
        {reply.questions.map((item) => (
          <li key={item.q}>
            <p>{item.q}</p>
            <ul>{item.options.map((option) => <li key={option}>{option}</li>)}</ul>
            <details>
              <summary>Show answer</summary>
              <p><strong>{item.options[item.answer]}</strong>. {item.why}</p>
            </details>
          </li>
        ))}
      </ol>
    );
  }
  return reply.text.split('```').map((part, index) =>
    index % 2 ? (
      <pre key={index} tabIndex={0}><code>{part.replace(/^[\w-]*\n/, '')}</code></pre>
    ) : (
      part.trim() && <div key={index} className="answer-text">{part.trim()}</div>
    ),
  );
}
