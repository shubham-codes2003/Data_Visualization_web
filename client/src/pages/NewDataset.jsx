import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, PencilLine } from 'lucide-react';
import api, { errMsg } from '../api/axios.js';
import { parseFile } from '../utils/files.js';
import { useToast } from '../context/ToastContext.jsx';
import { Field, Spinner } from '../components/ui.jsx';

export default function NewDataset() {
  const navigate = useNavigate();
  const toast = useToast();
  const [mode, setMode] = useState('upload');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [columnsText, setColumnsText] = useState('Category, Value');
  const [parsed, setParsed] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);

  const handleFile = async (file) => {
    if (!file) return;
    setError(''); setParsed(null);
    try {
      const result = await parseFile(file);
      setParsed({ ...result, fileName: file.name });
      if (!name) setName(file.name.replace(/\.[^.]+$/, ''));
    } catch (e) { setError(e.message); }
  };

  const save = async () => {
    if (!name.trim()) return setError('Give your dataset a name.');
    let payload;
    if (mode === 'upload') {
      if (!parsed) return setError('Choose a CSV or Excel file first.');
      payload = { name, description, source: parsed.source, columns: parsed.columns, rows: parsed.rows };
    } else {
      const columns = columnsText.split(',').map((c) => c.trim()).filter(Boolean);
      if (!columns.length) return setError('Enter at least one column name, separated by commas.');
      payload = { name, description, source: 'manual', columns, rows: [Object.fromEntries(columns.map((c) => [c, '']))] };
    }
    setBusy(true); setError('');
    try { const { data } = await api.post('/datasets', payload); toast.success('Dataset saved.'); navigate(`/datasets/${data._id}`); }
    catch (e) { setError(errMsg(e)); }
    finally { setBusy(false); }
  };

  const tab = (id, label, Icon) => (
    <button onClick={() => { setMode(id); setError(''); }} className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${mode === id ? 'bg-white shadow-sm dark:bg-ink-700' : 'text-slate-500'}`}><Icon className="h-4 w-4" />{label}</button>
  );

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div><h1 className="text-3xl font-extrabold tracking-tight">Add data</h1><p className="mt-1 text-slate-500">Upload a file, or start with an empty table and type your numbers in.</p></div>
      <div className="flex gap-1 rounded-2xl bg-slate-100 p-1 dark:bg-ink-800">{tab('upload', 'Upload file', UploadCloud)}{tab('manual', 'Enter manually', PencilLine)}</div>
      <div className="card space-y-5">
        {error && <div className="rounded-xl bg-red-50 p-3 text-sm text-red-600 dark:bg-red-500/10" role="alert">{error}</div>}
        {mode === 'upload' ? (
          <label onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={(e) => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files[0]); }}
            className={`flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition ${drag ? 'border-brand-500 bg-brand-500/5' : 'border-slate-300 dark:border-ink-700'}`}>
            <UploadCloud className="mb-2 h-9 w-9 text-slate-400" />
            <span className="font-semibold">{parsed ? parsed.fileName : 'Drop a file here or click to browse'}</span>
            <span className="mt-1 text-xs text-slate-500">.csv, .xlsx or .xls, up to 5 MB. The first row must hold column names.</span>
            <input type="file" accept=".csv,.xlsx,.xls" className="sr-only" onChange={(e) => handleFile(e.target.files[0])} />
            {parsed && <span className="mt-3 rounded-full bg-brand-500/10 px-3 py-1 text-xs font-medium text-brand-600">{parsed.rows.length} rows · {parsed.columns.length} columns detected</span>}
          </label>
        ) : (
          <Field label="Column names"><input className="input" value={columnsText} onChange={(e) => setColumnsText(e.target.value)} placeholder="Month, Sales, Profit" /><p className="mt-1 text-xs text-slate-500">Separate with commas. You can add rows and more columns afterwards.</p></Field>
        )}
        <Field label="Dataset name"><input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Monthly sales 2026" /></Field>
        <Field label="Description (optional)"><input className="input" value={description} onChange={(e) => setDescription(e.target.value)} /></Field>
        <button className="btn-primary w-full" onClick={save} disabled={busy}>{busy ? <Spinner className="h-4 w-4 !text-white" /> : 'Save dataset'}</button>
      </div>
    </div>
  );
}
