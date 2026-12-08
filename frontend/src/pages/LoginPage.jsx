import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function LoginPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login, register, token } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (token) {
      navigate('/book', { replace: true });
    }
  }, [token, navigate]);

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'register') {
        await register(form);
      } else {
        await login(form.email, form.password);
      }
      navigate('/book');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="page auth-layout">
      <section className="hero-copy">
        <p className="eyebrow">DELIVERY, MADE SIMPLE</p>
        <h1>Every parcel has a journey. Track yours here.</h1>
        <p>Book a pickup, follow every update, and know exactly where your delivery is headed.</p>
        <div className="hero-stat"><strong>01</strong><span>Book it with confidence</span></div>
        <div className="hero-stat"><strong>02</strong><span>Follow it all the way</span></div>
      </section>
      <section className="panel auth-panel">
        <p className="eyebrow">{mode === 'login' ? 'WELCOME BACK' : 'GET STARTED'}</p>
        <h2>{mode === 'login' ? 'Sign in to SwiftParcel' : 'Create your account'}</h2>
        <p className="muted">Your reliable courier partner, from pickup to doorstep.</p>
        <form onSubmit={submit} className="stack-form">
          {mode === 'register' && (
            <>
              <label>Full name<input name="name" value={form.name} onChange={updateField} required /></label>
              <label>Phone<input name="phone" type="tel" value={form.phone} onChange={updateField} /></label>
            </>
          )}
          <label>Email address<input name="email" type="email" value={form.email} onChange={updateField} required /></label>
          <label>Password<input name="password" type="password" value={form.password} onChange={updateField} minLength="6" required /></label>
          {error && <p className="error-message" role="alert">{error}</p>}
          <button className="button button-primary" disabled={busy}>
            {busy ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>
        <p className="switch-mode">
          {mode === 'login' ? 'New to SwiftParcel?' : 'Already have an account?'}{' '}
          <button className="inline-button" onClick={() => { setError(''); setMode(mode === 'login' ? 'register' : 'login'); }}>
            {mode === 'login' ? 'Create an account' : 'Sign in'}
          </button>
        </p>
      </section>
    </main>
  );
}

export default LoginPage;
