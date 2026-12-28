// Renders structured lesson blocks. Everything is plain React text; no raw HTML.
import { Fragment } from 'react';
import { ArrowRight, Info } from 'lucide-react';

function Block({ block }) {
  if (block.type === 'p') return <p>{block.text}</p>;
  if (block.type === 'list') return <ul>{block.items.map((item) => <li key={item}>{item}</li>)}</ul>;
  if (block.type === 'note') {
    return (
      <aside className="note">
        <Info size={16} aria-hidden="true" />
        <p>{block.text}</p>
      </aside>
    );
  }
  if (block.type === 'code') {
    return (
      <figure className="code">
        <figcaption>{block.language}</figcaption>
        <pre tabIndex={0}><code>{block.code}</code></pre>
      </figure>
    );
  }
  if (block.type === 'flow') {
    return (
      <figure className="flow">
        <ol>
          {block.steps.map((step, index) => (
            <Fragment key={step}>
              <li>
                <span>{step}</span>
                {index < block.steps.length - 1 && <ArrowRight size={14} aria-hidden="true" />}
              </li>
            </Fragment>
          ))}
        </ol>
        <figcaption>{block.label}</figcaption>
      </figure>
    );
  }
  if (block.type === 'table') {
    return (
      <div className="table-wrap" tabIndex={0}>
        <table>
          <thead><tr>{block.head.map((cell, i) => <th key={i} scope="col">{cell}</th>)}</tr></thead>
          <tbody>{block.rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>)}</tbody>
        </table>
      </div>
    );
  }
  return null;
}

export default function Blocks({ blocks }) {
  return blocks.map((block, index) => <Block key={index} block={block} />);
}
