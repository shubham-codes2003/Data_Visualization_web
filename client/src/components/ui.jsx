import { useState } from 'react';
import { Eye, EyeOff, Loader2, BarChart3 } from 'lucide-react';

export const Spinner = ({ className = 'h-6 w-6' }) => <Loader2 className={`animate-spin text-brand-500 ${className}`} aria-label="Loading" />;

export function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 px-6 py-14 text-center dark:border-ink-700">
      {Icon && <Icon className="mb-3 h-9 w-9 text-slate-400" />}
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">{text}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Field({ label, error, children }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}

export function PasswordInput({ value, onChange, placeholder = '••••••••', autoComplete }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input className="input pr-10" type={show ? 'text' : 'password'} value={value} onChange={onChange} placeholder={placeholder} autoComplete={autoComplete} />
      <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600" aria-label={show ? 'Hide password' : 'Show password'}>
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

export function Logo({ light }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-iris-600 text-white"><BarChart3 className="h-5 w-5" /></span>
      <span className={`text-lg font-extrabold tracking-tight ${light ? 'text-white' : ''}`}>DataVista</span>
    </div>
  );
}

export function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-ink-950 p-12 text-white lg:flex">
        <div className="pointer-events-none absolute -left-20 top-1/3 h-96 w-96 rounded-full bg-brand-500/25 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-iris-500/30 blur-3xl" />
        <Logo light />
        <div className="relative max-w-md">
          <h2 className="text-4xl font-extrabold leading-tight">Turn spreadsheets into answers.</h2>
          <p className="mt-4 text-slate-300">Upload a CSV or Excel file, pick two columns, and see your numbers as a chart you can share.</p>
          <svg viewBox="0 0 320 120" className="mt-10 w-full" aria-hidden="true">
            <defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stopColor="#2dd4bf" /><stop offset="1" stopColor="#818cf8" /></linearGradient></defs>
            <polyline fill="none" stroke="url(#g)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" points="0,95 50,80 100,88 150,50 200,60 250,25 320,10" />
            {[[0, 95], [50, 80], [100, 88], [150, 50], [200, 60], [250, 25], [320, 10]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4" fill="#0b1020" stroke="#2dd4bf" strokeWidth="2" />)}
          </svg>
        </div>
        <p className="relative text-sm text-slate-400">Your datasets are private to your account.</p>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-md animate-rise">
          <div className="mb-8 lg:hidden"><Logo /></div>
          <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-6 text-center text-sm text-slate-500">{footer}</div>
        </div>
      </div>
    </div>
  );
}
