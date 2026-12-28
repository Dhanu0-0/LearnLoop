import { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePrefs, useStores } from '../hooks/index.js';
import { useServiceWorker } from '../hooks/useServiceWorker.js';
import { setPrefs } from '../services/prefs.js';
import { clearAll } from '../services/database.js';
import { formatBytes } from '../lib/learning.js';
import { useStorageEstimate } from './Downloads.jsx';
import { ConfirmDialog, PageHeader } from '../components/ui/index.jsx';

function Choice({ legend, name, value, options }) {
  return (
    <fieldset className="choice">
      <legend>{legend}</legend>
      {options.map(([id, label]) => (
        <label key={id}>
          <input type="radio" name={name} checked={value === id} onChange={() => setPrefs({ [name]: id })} /> {label}
        </label>
      ))}
    </fieldset>
  );
}

export default function Settings() {
  const prefs = usePrefs();
  const data = useStores('progress', 'downloads');
  const estimate = useStorageEstimate(data);
  const { offlineReady, supported } = useServiceWorker();
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState('');

  return (
    <div className="page narrow">
      <PageHeader title="Settings" />

      <section className="setting">
        <h2>Reading</h2>
        <Choice legend="Theme" name="theme" value={prefs.theme} options={[['light', 'Light'], ['dark', 'Dark']]} />
        <Choice legend="Lesson text size" name="textSize" value={prefs.textSize} options={[['small', 'Small'], ['medium', 'Medium'], ['large', 'Large']]} />
      </section>

      <section className="setting">
        <h2>Demo tools</h2>
        <label className="switch">
          <input type="checkbox" checked={prefs.simulateOffline} onChange={(event) => setPrefs({ simulateOffline: event.target.checked })} />
          Simulate offline mode
        </label>
        <p className="hint">Makes the app behave as if the network were down, for presentations. To test real offline use, turn off your network.</p>
      </section>

      <section className="setting">
        <h2>Storage and data</h2>
        <p>
          {estimate ? `LearnLoop uses about ${formatBytes(estimate.usage)} on this device. ` : 'This browser does not report storage use. '}
          <Link to="/downloads">Manage downloads</Link>
        </p>
        <p className="hint">Progress, scores, bookmarks and saved answers stay in this browser. There is no account or cloud sync, so clearing browser data removes them.</p>
        <button type="button" className="button danger" onClick={() => setConfirming(true)}>Delete all local data</button>
        {message && <p role="status">{message}</p>}
      </section>

      <section className="setting">
        <h2>About</h2>
        <p>LearnLoop 1.0. Offline app files: {!supported ? 'not cached in this mode' : offlineReady ? 'ready' : 'preparing'}.</p>
        <p className="hint">Course text is original LearnLoop material and has not been reviewed by an external expert.</p>
      </section>

      <ConfirmDialog
        open={confirming}
        title="Delete all local data?"
        message="This removes every download, your progress, quiz scores, bookmarks and saved answers from this device. It cannot be undone."
        confirmLabel="Delete everything"
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          clearAll().then(() => setMessage('All local data was deleted.'), () => setMessage('The data could not be deleted.'));
        }}
      />
    </div>
  );
}
