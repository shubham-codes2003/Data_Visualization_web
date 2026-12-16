import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { errMsg } from '../api/axios.js';
import { AuthShell, Field, PasswordInput, Spinner } from '../components/ui.jsx';

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  if (user) return <Navigate to="/dashboard" replace />;

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = 'Enter your full name.';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Enter a valid email address.';
    if (form.password.length < 6) errs.password = 'Use at least 6 characters.';
    if (form.confirmPassword !== form.password) errs.confirmPassword = 'Passwords do not match.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true); setServerError('');
    try { await register(form); navigate('/dashboard', { replace: true }); }
    catch (err) { setServerError(errMsg(err)); }
    finally { setBusy(false); }
  };

  return (
    <AuthShell title="Create your account" subtitle="It takes less than a minute."
      footer={<>Already have an account? <Link to="/login" className="font-semibold text-brand-600">Log in</Link></>}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        {serverError && <div className="rounded-xl bg-red-50 p-3 text-sm text-red-600 dark:bg-red-500/10" role="alert">{serverError}</div>}
        <Field label="Full name" error={errors.name}><input className="input" autoComplete="name" value={form.name} onChange={set('name')} /></Field>
        <Field label="Email address" error={errors.email}><input className="input" type="email" autoComplete="email" value={form.email} onChange={set('email')} /></Field>
        <Field label="Password" error={errors.password}><PasswordInput autoComplete="new-password" value={form.password} onChange={set('password')} /></Field>
        <Field label="Confirm password" error={errors.confirmPassword}><PasswordInput autoComplete="new-password" value={form.confirmPassword} onChange={set('confirmPassword')} /></Field>
        <button className="btn-primary w-full" disabled={busy}>{busy ? <Spinner className="h-4 w-4 !text-white" /> : 'Create account'}</button>
      </form>
    </AuthShell>
  );
}
