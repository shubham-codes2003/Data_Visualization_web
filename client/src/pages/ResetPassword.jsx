import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { errMsg } from '../api/axios.js';
import { useToast } from '../context/ToastContext.jsx';
import { AuthShell, Field, PasswordInput, Spinner } from '../components/ui.jsx';

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState({ password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return setError('Use at least 6 characters.');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match.');
    setBusy(true); setError('');
    try { await api.post(`/auth/reset-password/${token}`, form); toast.success('Password updated. Log in with your new password.'); navigate('/login'); }
    catch (err) { setError(errMsg(err)); }
    finally { setBusy(false); }
  };

  return (
    <AuthShell title="Choose a new password" subtitle="Pick something you haven’t used before." footer={<Link to="/login" className="font-semibold text-brand-600">Back to log in</Link>}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        {error && <div className="rounded-xl bg-red-50 p-3 text-sm text-red-600 dark:bg-red-500/10" role="alert">{error}</div>}
        <Field label="New password"><PasswordInput value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></Field>
        <Field label="Confirm new password"><PasswordInput value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} /></Field>
        <button className="btn-primary w-full" disabled={busy}>{busy ? <Spinner className="h-4 w-4 !text-white" /> : 'Update password'}</button>
      </form>
    </AuthShell>
  );
}
