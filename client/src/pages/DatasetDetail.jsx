import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Save, Trash2, ArrowLeft, Table2, BarChart3 } from 'lucide-react';
import api, { errMsg } from '../api/axios.js';
import { useToast } from '../context/ToastContext.jsx';
import DataTable from '../components/DataTable.jsx';
import ChartBuilder from '../components/ChartBuilder.jsx';
import { EmptyState, Spinner } from '../components/ui.jsx';

export default function DatasetDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [ds, setDs] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [tab, setTab] = useState('table');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get(`/datasets/${id}`).then((r) => setDs({ name: r.data.name, description: r.data.description, columns: r.data.columns, rows: r.data.rows })).catch((e) => { if (e.response?.status === 404 || e.response?.status === 400 || e.response?.status === 500) setNotFound(true); else toast.error(errMsg(e)); });
  }, [id]);

  useEffect(() => {
    const warn = (e) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  if (notFound) return <EmptyState title="Dataset not found" text="It may have been deleted, or it belongs to another account." action={<Link to="/datasets" className="btn-primary">Back to datasets</Link>} />;
  if (!ds) return <div className="grid h-64 place-items-center"><Spinner /></div>;

  const update = (patch) => { setDs((d) => ({ ...d, ...patch })); setDirty(true); };

  const save = async () => {
    if (!ds.name.trim()) return toast.error('Dataset name is required.');
    setSaving(true);
    try { await api.put(`/datasets/${id}`, ds); setDirty(false); toast.success('Changes saved.'); }
    catch (e) { toast.error(errMsg(e)); }
    finally { setSaving(false); }
  };

  const remove = async () => {
    if (!window.confirm(`Delete “${ds.name}”? This cannot be undone.`)) return;
    try { await api.delete(`/datasets/${id}`); toast.success('Dataset deleted.'); setDirty(false); navigate('/datasets'); }
    catch (e) { toast.error(errMsg(e)); }
  };

  const tabBtn = (t, label, Icon) => (
    <button onClick={() => setTab(t)} className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${tab === t ? 'bg-white shadow-sm dark:bg-ink-700' : 'text-slate-500'}`}><Icon className="h-4 w-4" />{label}</button>
  );

  return (
    <div className="space-y-6">
      <Link to="/datasets" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 dark:hover:text-white"><ArrowLeft className="h-4 w-4" />All datasets</Link>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <input className="min-w-0 flex-1 bg-transparent text-3xl font-extrabold tracking-tight focus:outline-none" value={ds.name} onChange={(e) => update({ name: e.target.value })} aria-label="Dataset name" />
        <div className="flex gap-2">
          <button className="btn-ghost" onClick={remove}><Trash2 className="h-4 w-4" />Delete</button>
          <button className="btn-primary" onClick={save} disabled={!dirty || saving}>{saving ? <Spinner className="h-4 w-4 !text-white" /> : <Save className="h-4 w-4" />}{dirty ? 'Save changes' : 'Saved'}</button>
        </div>
      </div>
      <div className="inline-flex gap-1 rounded-2xl bg-slate-100 p-1 dark:bg-ink-800">{tabBtn('table', 'Table', Table2)}{tabBtn('chart', 'Chart', BarChart3)}</div>
      {tab === 'table'
        ? <DataTable columns={ds.columns} rows={ds.rows} onRowsChange={(rows) => update({ rows })} onColumnsChange={(columns, rows) => update({ columns, rows })} />
        : <ChartBuilder key={ds.columns.join('|')} columns={ds.columns} rows={ds.rows} datasetName={ds.name} />}
    </div>
  );
}
