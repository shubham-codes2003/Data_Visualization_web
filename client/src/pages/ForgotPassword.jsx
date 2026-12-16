import { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api/axios.js';
import { AuthShell, Field, Spinner } from '../components/ui.jsx';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Enter a valid email address.');
    setBusy(true); setError('');
    try { setResult((await api.post('/auth/forgot-password', { email })).data); }
    catch (err) { setError(errMsg(err)); }
    finally { setBusy(false); }
  };

  return (
    <AuthShell title="Reset your password" subtitle="Enter your email and we’ll create a reset link."
      footer={<Link to="/login" className="font-semibold text-brand-600">Back to log in</Link>}>
      {result ? (
        <div className="space-y-3 rounded-xl bg-brand-500/10 p-4 text-sm">
          <p>{result.message}</p>
          {result.devResetLink && (
            <p className="break-all">Development mode: no email is sent. Open this link to continue:<br /><Link className="font-semibold text-brand-600 underline" to={new URL(result.devResetLink).pathname}>{result.devResetLink}</Link></p>
          )}
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Field label="Email address" error={error}><input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
          <button className="btn-primary w-full" disabled={busy}>{busy ? <Spinner className="h-4 w-4 !text-white" /> : 'Create reset link'}</button>
        </form>
      )}
    </AuthShell>
  );
}
