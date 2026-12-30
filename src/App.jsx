import React, { useEffect, useState } from 'react';
import { supabase, requestCode, verifyCode, loadRecap, YEAR } from './supabase.js';
import Recap from './Recap.jsx';
import { sampleRecap, sampleNewcomer } from './sample.js';

const params = new URLSearchParams(window.location.search);
const isDemo = params.has('demo');
const demoRecap = params.get('demo') === 'new' ? sampleNewcomer : sampleRecap;

export default function App() {
  const [stage, setStage] = useState(isDemo ? 'recap' : 'loading'); // loading | email | code | recap | empty
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [recap, setRecap] = useState(isDemo ? demoRecap : null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const showRecap = async () => {
    const { data, error: loadError } = await loadRecap();
    if (loadError) {
      setError('We could not load your recap. Please try again.');
      setStage('email');
      return;
    }
    if (!data) {
      setStage('empty');
      return;
    }
    setRecap(data);
    setStage('recap');
  };

  // Returning visitors who are still signed in go straight to their recap.
  useEffect(() => {
    if (isDemo) return;
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) showRecap();
      else setStage('email');
    });
  }, []);

  const sendCode = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    const address = email.trim().toLowerCase();
    const { error: sendError } = await requestCode(address);
    setBusy(false);
    if (sendError) {
      setError(
        sendError.status === 429
          ? 'Too many attempts. Please wait a minute and try again.'
          : 'We could not find a recap for that email. Use your betterhomes work address.',
      );
      return;
    }
    setEmail(address);
    setStage('code');
  };

  const checkCode = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    const { error: verifyError } = await verifyCode(email, code.trim());
    if (verifyError) {
      setBusy(false);
      setError('That code did not work. Check it and try again, or ask for a new one.');
      return;
    }
    await showRecap();
    setBusy(false);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setRecap(null);
    setCode('');
    setStage('email');
  };

  if (stage === 'recap' && recap) {
    return <Recap name={recap.name} data={recap.data} year={YEAR} onSignOut={isDemo ? null : signOut} />;
  }

  return (
    <main className="shell">
      <div className="gate">
        <span className="wordmark">betterhomes</span>
        <div className="gate-mid">
          <span className="eyebrow sand-text">Your year, your story</span>
          <div className="gate-year" aria-hidden="true">{YEAR}</div>

          {stage === 'loading' && <p className="body soft">One moment…</p>}

          {stage === 'email' && (
            <form onSubmit={sendCode} className="form">
              <h1 className="gate-title">Your {YEAR} is ready.</h1>
              <p className="body soft">Enter your betterhomes email and we'll send you a code to open it.</p>
              <label className="label" htmlFor="email">Work email</label>
              <input
                id="email"
                className="input"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="you@bhomes.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              {error && <p className="error" role="alert">{error}</p>}
              <button className="cta" type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send my code'}</button>
            </form>
          )}

          {stage === 'code' && (
            <form onSubmit={checkCode} className="form">
              <h1 className="gate-title">Check your inbox.</h1>
              <p className="body soft">We sent a six-digit code to {email}.</p>
              <label className="label" htmlFor="code">Your code</label>
              <input
                id="code"
                className="input code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]*"
                maxLength={8}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                required
              />
              {error && <p className="error" role="alert">{error}</p>}
              <button className="cta" type="submit" disabled={busy}>{busy ? 'Opening…' : 'See my year'}</button>
              <button className="link" type="button" onClick={() => { setStage('email'); setCode(''); setError(''); }}>
                Use a different email
              </button>
            </form>
          )}

          {stage === 'empty' && (
            <div className="form">
              <h1 className="gate-title">Nothing here yet.</h1>
              <p className="body soft">We couldn't find a {YEAR} recap for your account. If that seems wrong, let the team know.</p>
              <button className="link" type="button" onClick={signOut}>Sign out</button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
