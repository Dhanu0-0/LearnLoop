import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Mark from '../components/brand/Mark.jsx';
import { useAuth } from '../app/App.jsx';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

export default function Login() {
  const auth = useAuth();
  const authRef = useRef(auth);
  authRef.current = auth;
  const navigate = useNavigate();
  const location = useLocation();
  const googleRef = useRef(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const returnTo = location.state?.from || '/dashboard';

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || !googleRef.current) return undefined;
    let cancelled = false;
    const render = () => {
      if (cancelled || !window.google?.accounts?.id || !googleRef.current) return;
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async ({ credential }) => {
          setError(''); setBusy(true);
          try { await authRef.current.loginGoogle(credential); navigate(returnTo, { replace: true }); }
          catch (issue) { setError(issue.message); }
          finally { setBusy(false); }
        },
      });
      googleRef.current.replaceChildren();
      window.google.accounts.id.renderButton(googleRef.current, { theme: 'outline', size: 'large', shape: 'pill', text: 'signin_with', width: 340, logo_alignment: 'left' });
    };
    if (window.google?.accounts?.id) render();
    else {
      const script = document.querySelector('#google-identity-script') || document.createElement('script');
      script.id = 'google-identity-script'; script.src = 'https://accounts.google.com/gsi/client'; script.async = true; script.defer = true; script.onload = render;
      if (!script.isConnected) document.head.appendChild(script);
    }
    return () => { cancelled = true; };
  }, [navigate, returnTo]);

  if (auth.user) return <Navigate to="/dashboard" replace />;
  const continueAsGuest = () => { auth.loginGuest(); navigate(returnTo, { replace: true }); };

  return (
    <main className="auth-page">
      <section className="auth-showcase"><div className="auth-orbit auth-orbit-a" /><div className="auth-orbit auth-orbit-b" /><Link to="/" className="auth-brand"><Mark size={34} /><span>Learn<b>Loop</b></span></Link><div className="auth-art"><img src="/agents/pomo.svg" alt="" /><img src="/agents/buki.svg" alt="" /><img src="/agents/byte.svg" alt="" /></div><div className="auth-showcase-copy"><p className="welcome-kicker"><span /> YOUR NEXT CHAPTER STARTS HERE</p><h1>Keep your curiosity<br /><em>in motion.</em></h1><p>Pick up your courses, track your growth, and get a little help from your study crew.</p></div><p className="auth-showcase-foot"><ShieldCheck size={15} /> Your learning progress stays on this device.</p></section>
      <section className="auth-form-side"><Link className="auth-back" to="/"><ArrowLeft size={16} /> Back to LearnLoop</Link><div className="auth-form-wrap"><span className="auth-spark"><Sparkles size={18} /></span><p className="eyebrow">WELCOME BACK</p><h2>Log in to your dashboard</h2><p className="muted">Sign in with Google, or continue as a guest to get started.</p>
        {GOOGLE_CLIENT_ID ? <div className={`google-action ${busy ? 'is-busy' : ''}`} aria-busy={busy}><div ref={googleRef} />{busy && <span className="google-busy">Signing you in…</span>}</div> : <div className="google-preview" aria-label="Google sign-in preview"><span className="google-g" aria-hidden="true">G</span><span>Continue with Google</span><small>Preview</small></div>}
        {error && <p className="auth-error" role="alert">{error}</p>}
        <div className="auth-divider"><span /> OR <span /></div>
        <button type="button" className="guest-button" onClick={continueAsGuest}>Continue as guest <ArrowRight size={17} /></button>
        <p className="auth-note">Google account sign-in will be connected later. Guest progress is saved on this browser.</p>
      </div><p className="auth-privacy">By continuing, you agree to use LearnLoop for learning. <span>Built for steady progress.</span></p></section>
    </main>
  );
}
