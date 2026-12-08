import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const { customer, role, login } = useAuth();
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (customer) return <Navigate to={role === 'agent' ? '/agent' : '/my-parcels'} replace />;

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form, isRegister);
      if (isRegister) {
        setIsRegister(false);
        setForm({ name: '', email: form.email, password: '', phone: '' });
        setError('Account created. Sign in with your new credentials.');
      } else {
        navigate('/my-parcels');
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="auth-layout">
      <div className="auth-story">
        <span className="eyebrow light-eyebrow">DELIVERY, MADE CLEAR</span>
        <h1>Your parcel.<br />Every step of<br />the way.</h1>
        <p>Book in a few taps and stay in the loop from pickup to doorstep.</p>
        <div className="story-footer"><span className="story-dot" /> Trusted across Gujarat</div>
      </div>
      <div className="auth-card">
        <div className="section-kicker">WELCOME TO SWIFTPARCEL</div>
        <h2>{isRegister ? 'Create your account' : 'Good to see you'}</h2>
        <p className="muted">{isRegister ? 'Set up an account to start sending.' : 'Sign in to book or track a delivery.'}</p>
        {error && <div className={error.startsWith('Account created') ? 'notice success-notice' : 'notice error-notice'}>{error}</div>}
        <form onSubmit={submit} className="form-stack">
          {isRegister && (
            <label>Full name<input name="name" value={form.name} onChange={update} autoComplete="name" required minLength="2" /></label>
          )}
          <label>Email address<input name="email" type="email" value={form.email} onChange={update} autoComplete="email" required /></label>
          {isRegister && <label>Phone <span className="optional">(optional)</span><input name="phone" type="tel" value={form.phone} onChange={update} autoComplete="tel" /></label>}
          <label>Password<input name="password" type="password" value={form.password} onChange={update} autoComplete={isRegister ? 'new-password' : 'current-password'} required minLength={isRegister ? 8 : undefined} /></label>
          <button className="primary-button full-button" disabled={loading}>{loading ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'} <span aria-hidden="true">→</span></button>
        </form>
        <p className="switch-mode">{isRegister ? 'Already have an account?' : 'New to SwiftParcel?'}{' '}
          <button className="inline-button" onClick={() => { setIsRegister(!isRegister); setError(''); }}> {isRegister ? 'Sign in' : 'Create an account'}</button>
        </p>
      </div>
    </section>
  );
}
