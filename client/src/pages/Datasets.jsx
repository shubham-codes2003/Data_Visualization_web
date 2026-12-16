import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Trash2, FileSpreadsheet, PlusCircle } from 'lucide-react';
import api, { errMsg } from '../api/axios.js';
import { useToast } from '../context/ToastContext.jsx';
import { EmptyState, Spinner } from '../components/ui.jsx';

export default function Datasets() {
  const toast = useToast();
  const [list, setList] = useState(null);
  const [search, setSearch] = useState('');
  const [source, setSource] = useState('');

  useEffect(() => {
    const t = setTimeout(() => {
      api.get('/datasets', { params: { search, source } }).then((r) => setList(r.data)).catch((e) => { toast.error(errMsg(e)); setList([]); });
    }, 250);
    return () => clearTimeout(t);
  }, [search, source]);

  const remove = async (d) => {
    if (!window.confirm(`Delete “${d.name}”? This cannot be undone.`)) return;
    try { await api.delete(`/datasets/${d._id}`); setList((l) => l.filter((x) => x._id !== d._id)); toast.success('Dataset deleted.'); }
    catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-extrabold tracking-tight">My datasets</h1>
        <Link to="/datasets/new" className="btn-primary"><PlusCircle className="h-4 w-4" />Add data</Link>
      </div>
      <div className="flex flex-wrap gap-3">
        <div className="relative w-full sm:w-80"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input className="input pl-9" placeholder="Search by name" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
        <select className="input w-auto" value={source} onChange={(e) => setSource(e.target.value)} aria-label="Filter by source">
          <option value="">All sources</option><option value="csv">CSV</option><option value="excel">Excel</option><option value="manual">Manual</option>
        </select>
      </div>
      {!list ? <div className="grid h-48 place-items-center"><Spinner /></div>
        : !list.length ? <EmptyState icon={FileSpreadsheet} title={search || source ? 'No datasets match' : 'No datasets yet'} text={search || source ? 'Try another name or clear the filter.' : 'Add a file or type in your data to get started.'} action={!search && !source && <Link to="/datasets/new" className="btn-primary">Add data</Link>} />
        : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((d) => (
              <div key={d._id} className="card flex flex-col transition hover:border-brand-500">
                <Link to={`/datasets/${d._id}`} className="flex-1">
                  <div className="flex items-start justify-between gap-2"><h3 className="font-bold">{d.name}</h3><span className="rounded-full bg-brand-500/10 px-2 py-0.5 text-xs font-medium text-brand-600 dark:text-brand-400">{d.source}</span></div>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-500">{d.description || d.columns.slice(0, 4).join(', ')}</p>
                </Link>
                <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                  <span>{d.rowCount} rows · {d.columns.length} columns · {new Date(d.updatedAt).toLocaleDateString()}</span>
                  <button onClick={() => remove(d)} className="rounded-lg p-1.5 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10" aria-label={`Delete ${d.name}`}><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            ))}
          </div>
        )}
    </div>
  );
}
