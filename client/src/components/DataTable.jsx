import { useMemo, useState } from 'react';
import { Plus, Trash2, Search, ChevronLeft, ChevronRight, Columns } from 'lucide-react';

const PAGE = 20;

// Editable table. `rows` is the full array; edits call onChange with a new array.
export default function DataTable({ columns, rows, onRowsChange, onColumnsChange, editable = true }) {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(0);

  const indexed = useMemo(() => rows.map((r, i) => ({ r, i })), [rows]);
  const filtered = useMemo(() => {
    if (!q.trim()) return indexed;
    const s = q.toLowerCase();
    return indexed.filter(({ r }) => columns.some((c) => String(r[c] ?? '').toLowerCase().includes(s)));
  }, [indexed, q, columns]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const current = Math.min(page, pages - 1);
  const visible = filtered.slice(current * PAGE, current * PAGE + PAGE);

  const setCell = (i, col, value) => {
    const next = rows.slice();
    // Store numbers as numbers so charts work
    next[i] = { ...next[i], [col]: value !== '' && !Number.isNaN(Number(value)) ? Number(value) : value };
    onRowsChange(next);
  };
  const addRow = () => { onRowsChange([...rows, Object.fromEntries(columns.map((c) => [c, '']))]); setQ(''); setPage(Math.floor(rows.length / PAGE)); };
  const delRow = (i) => onRowsChange(rows.filter((_, idx) => idx !== i));
  const addColumn = () => {
    const name = window.prompt('New column name');
    if (!name?.trim()) return;
    if (columns.includes(name.trim())) return alert('That column already exists.');
    onColumnsChange([...columns, name.trim()], rows.map((r) => ({ ...r, [name.trim()]: '' })));
  };

  return (
    <div className="card !p-0 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4 dark:border-ink-700">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9" placeholder="Search rows" value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} />
        </div>
        {editable && (
          <div className="flex gap-2">
            <button className="btn-ghost" onClick={addColumn}><Columns className="h-4 w-4" />Add column</button>
            <button className="btn-ghost" onClick={addRow}><Plus className="h-4 w-4" />Add row</button>
          </div>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 dark:bg-ink-800">
            <tr>
              <th className="w-12 px-4 py-3 font-semibold text-slate-500">#</th>
              {columns.map((c) => <th key={c} className="whitespace-nowrap px-4 py-3 font-semibold">{c}</th>)}
              {editable && <th className="w-12" />}
            </tr>
          </thead>
          <tbody>
            {visible.map(({ r, i }) => (
              <tr key={i} className="border-t border-slate-100 dark:border-ink-800">
                <td className="px-4 py-1.5 text-slate-400">{i + 1}</td>
                {columns.map((c) => (
                  <td key={c} className="px-2 py-1">
                    {editable
                      ? <input className="w-full min-w-[110px] rounded-lg border border-transparent bg-transparent px-2 py-1.5 hover:border-slate-200 focus:border-brand-500 focus:bg-white dark:hover:border-ink-700 dark:focus:bg-ink-800" value={r[c] ?? ''} onChange={(e) => setCell(i, c, e.target.value)} aria-label={`${c}, row ${i + 1}`} />
                      : <span className="px-2">{String(r[c] ?? '')}</span>}
                  </td>
                ))}
                {editable && <td className="px-2"><button onClick={() => delRow(i)} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10" aria-label={`Delete row ${i + 1}`}><Trash2 className="h-4 w-4" /></button></td>}
              </tr>
            ))}
            {!visible.length && <tr><td colSpan={columns.length + 2} className="px-4 py-10 text-center text-slate-500">{rows.length ? 'No rows match your search.' : 'No rows yet. Use “Add row” to start.'}</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-sm text-slate-500 dark:border-ink-700">
        <span>{filtered.length} of {rows.length} rows</span>
        <div className="flex items-center gap-2">
          <button className="btn-ghost !p-2" disabled={current === 0} onClick={() => setPage(current - 1)} aria-label="Previous page"><ChevronLeft className="h-4 w-4" /></button>
          <span>{current + 1} / {pages}</span>
          <button className="btn-ghost !p-2" disabled={current >= pages - 1} onClick={() => setPage(current + 1)} aria-label="Next page"><ChevronRight className="h-4 w-4" /></button>
        </div>
      </div>
    </div>
  );
}
