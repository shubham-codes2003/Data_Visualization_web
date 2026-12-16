import { useState } from 'react';
import api, { errMsg } from '../api/axios.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { Field, PasswordInput, Spinner } from '../components/ui.jsx';

export default function Profile() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [name, setName] = useState(user.name);
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [busy, setBusy] = useState(false);

  const save = async (body, after) => {
    setBusy(true);
    try { const { data } = await api.put('/auth/me', body); setUser(data.user); toast.success('Profile updated.'); after?.(); }
    catch (e) { toast.error(errMsg(e)); }
    finally { setBusy(false); }
  };

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight">Profile</h1>
      <form className="card space-y-4" onSubmit={(e) => { e.preventDefault(); save({ name }); }}>
        <h2 className="font-bold">Your details</h2>
        <Field label="Full name"><input className="input" value={name} onChange={(e) => setName(e.target.value)} /></Field>
        <Field label="Email address"><input className="input opacity-60" value={user.email} disabled /></Field>
        <p className="text-xs text-slate-500">Member since {new Date(user.createdAt).toLocaleDateString()}</p>
        <button className="btn-primary" disabled={busy || name === user.name}>{busy ? <Spinner className="h-4 w-4 !text-white" /> : 'Save changes'}</button>
      </form>
      <form className="card space-y-4" onSubmit={(e) => { e.preventDefault(); save(pw, () => setPw({ currentPassword: '', newPassword: '' })); }}>
        <h2 className="font-bold">Change password</h2>
        <Field label="Current password"><PasswordInput value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></Field>
        <Field label="New password"><PasswordInput value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></Field>
        <button className="btn-primary" disabled={busy || !pw.newPassword}>Update password</button>
      </form>
    </div>
  );
}
