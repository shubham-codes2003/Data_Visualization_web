import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { errMsg } from '../api/axios.js';
import { AuthShell, Field, PasswordInput, Spinner } from '../components/ui.jsx';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Enter a valid email address.';
    if (!form.password) errs.password = 'Enter your password.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true); setServerError('');
    try { await login(form.email, form.password); navigate(location.state?.from?.pathname || '/dashboard', { replace: true }); }
    catch (err) { setServerError(errMsg(err)); }
    finally { setBusy(false); }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Log in to see your datasets and charts."
      footer={<>New to DataVista? <Link to="/register" className="font-semibold text-brand-600">Create an account</Link></>}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        {serverError && <div className="rounded-xl bg-red-50 p-3 text-sm text-red-600 dark:bg-red-500/10" role="alert">{serverError}</div>}
        <Field label="Email address" error={errors.email}><input className="input" type="email" autoComplete="email" placeholder="you@company.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
        <Field label="Password" error={errors.password}><PasswordInput autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></Field>
        <div className="text-right"><Link to="/forgot-password" className="text-sm font-medium text-brand-600">Forgot password?</Link></div>
        <button className="btn-primary w-full" disabled={busy}>{busy ? <Spinner className="h-4 w-4 !text-white" /> : 'Log in'}</button>
      </form>
    </AuthShell>
  );
}
