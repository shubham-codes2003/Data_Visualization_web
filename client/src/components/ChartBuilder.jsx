import { useMemo, useRef, useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, LineChart, Line, AreaChart, Area, PieChart, Pie, Cell, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { BarChart3, LineChart as LineIcon, AreaChart as AreaIcon, PieChart as PieIcon, CircleDot, ScatterChart as ScatterIcon, Download } from 'lucide-react';
import { numericColumns, isNumeric } from '../utils/files.js';
import { downloadChartPng } from '../utils/downloadChart.js';
import { useTheme } from '../context/ThemeContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { EmptyState, Field } from './ui.jsx';

const TYPES = [
  { id: 'bar', label: 'Bar', icon: BarChart3 },
  { id: 'line', label: 'Line', icon: LineIcon },
  { id: 'area', label: 'Area', icon: AreaIcon },
  { id: 'pie', label: 'Pie', icon: PieIcon },
  { id: 'donut', label: 'Donut', icon: CircleDot },
  { id: 'scatter', label: 'Scatter', icon: ScatterIcon },
];
const SWATCHES = ['#0d9488', '#4f46e5', '#f59e0b', '#e11d48', '#0ea5e9', '#7c3aed'];
const PIE_COLORS = ['#0d9488', '#4f46e5', '#f59e0b', '#e11d48', '#0ea5e9', '#7c3aed', '#84cc16', '#ec4899', '#14b8a6', '#f97316'];
const MAX_POINTS = 200;

export default function ChartBuilder({ columns, rows, datasetName }) {
  const { dark } = useTheme();
  const toast = useToast();
  const chartRef = useRef(null);
  const numCols = useMemo(() => numericColumns(columns, rows), [columns, rows]);

  const [type, setType] = useState('bar');
  const [xKey, setXKey] = useState(columns[0] || '');
  const [yKey, setYKey] = useState(numCols.find((c) => c !== columns[0]) || numCols[0] || columns[1] || '');
  const [color, setColor] = useState(SWATCHES[0]);
  const [title, setTitle] = useState(`${datasetName} overview`);
  const [filterCol, setFilterCol] = useState('');
  const [filterText, setFilterText] = useState('');

  // Keep selections valid if columns change (e.g. a column is renamed or deleted).
  const safeX = columns.includes(xKey) ? xKey : columns[0];
  const safeY = columns.includes(yKey) ? yKey : numCols[0] || columns[0];

  const data = useMemo(() => {
    const filtered = filterCol && filterText
      ? rows.filter((r) => String(r[filterCol] ?? '').toLowerCase().includes(filterText.toLowerCase()))
      : rows;
    const limit = type === 'pie' || type === 'donut' ? 30 : MAX_POINTS;
    return filtered
      .filter((r) => isNumeric(r[safeY]))
      .slice(0, limit)
      .map((r) => ({ x: type === 'scatter' ? Number(r[safeX]) : String(r[safeX] ?? ''), y: Number(r[safeY]) }))
      .filter((d) => (type === 'scatter' ? !Number.isNaN(d.x) : true));
  }, [rows, safeX, safeY, type, filterCol, filterText]);

  const axis = { stroke: dark ? '#64748b' : '#94a3b8', tick: { fill: dark ? '#94a3b8' : '#64748b', fontSize: 12 } };
  const grid = dark ? '#2a3563' : '#e2e8f0';
  const tipStyle = { borderRadius: 12, border: 'none', background: dark ? '#1a2347' : '#fff', color: dark ? '#e2e8f0' : '#0f172a', boxShadow: '0 8px 24px rgba(0,0,0,.15)' };
  const margin = { top: 8, right: 16, left: 0, bottom: 8 };

  const renderChart = () => {
    const common = { data, margin };
    const cartesian = (
      <>
        <CartesianGrid strokeDasharray="3 3" stroke={grid} />
        <XAxis dataKey="x" {...axis} type={type === 'scatter' ? 'number' : 'category'} name={safeX} />
        <YAxis dataKey="y" {...axis} name={safeY} />
        <Tooltip contentStyle={tipStyle} />
      </>
    );
    switch (type) {
      case 'line': return <LineChart {...common}>{cartesian}<Line type="monotone" dataKey="y" name={safeY} stroke={color} strokeWidth={3} dot={{ r: 3 }} /></LineChart>;
      case 'area': return <AreaChart {...common}>{cartesian}<Area type="monotone" dataKey="y" name={safeY} stroke={color} fill={color} fillOpacity={0.25} strokeWidth={3} /></AreaChart>;
      case 'scatter': return <ScatterChart margin={margin}>{cartesian}<Scatter data={data} name={safeY} fill={color} /></ScatterChart>;
      case 'pie':
      case 'donut':
        return (
          <PieChart>
            <Tooltip contentStyle={tipStyle} />
            <Legend />
            <Pie data={data} dataKey="y" nameKey="x" innerRadius={type === 'donut' ? '55%' : 0} outerRadius="80%" paddingAngle={type === 'donut' ? 2 : 0} stroke={dark ? '#111833' : '#fff'}>
              {data.map((_, i) => <Cell key={i} fill={i === 0 ? color : PIE_COLORS[(i + 1) % PIE_COLORS.length]} />)}
            </Pie>
          </PieChart>
        );
      default: return <BarChart {...common}>{cartesian}<Bar dataKey="y" name={safeY} fill={color} radius={[6, 6, 0, 0]} /></BarChart>;
    }
  };

  if (!columns.length || !numCols.length)
    return <EmptyState icon={BarChart3} title="No numeric column to chart" text="Charts need at least one column that contains numbers. Edit your data in the Table tab, then come back." />;

  const download = () => (downloadChartPng(chartRef.current, { title, dark }) ? toast.success('Chart downloaded as PNG.') : toast.error('Nothing to download yet.'));

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
      <div className="card space-y-4">
        <div>
          <span className="label">Chart type</span>
          <div className="grid grid-cols-3 gap-2">
            {TYPES.map(({ id, label, icon: Icon }) => (
              <button key={id} onClick={() => setType(id)} aria-pressed={type === id}
                className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-xs font-medium transition ${type === id ? 'border-brand-500 bg-brand-500/10 text-brand-600 dark:text-brand-400' : 'border-slate-200 hover:bg-slate-50 dark:border-ink-700 dark:hover:bg-ink-800'}`}>
                <Icon className="h-4 w-4" />{label}
              </button>
            ))}
          </div>
        </div>
        <Field label="Chart title"><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
        <Field label={type === 'pie' || type === 'donut' ? 'Labels (X)' : 'X-axis'}>
          <select className="input" value={safeX} onChange={(e) => setXKey(e.target.value)}>{columns.map((c) => <option key={c}>{c}</option>)}</select>
        </Field>
        <Field label={type === 'pie' || type === 'donut' ? 'Values (Y)' : 'Y-axis'}>
          <select className="input" value={safeY} onChange={(e) => setYKey(e.target.value)}>{numCols.map((c) => <option key={c}>{c}</option>)}</select>
        </Field>
        <div>
          <span className="label">Colour</span>
          <div className="flex flex-wrap items-center gap-2">
            {SWATCHES.map((c) => <button key={c} onClick={() => setColor(c)} aria-label={`Use colour ${c}`} className={`h-7 w-7 rounded-full border-2 ${color === c ? 'border-slate-900 dark:border-white' : 'border-transparent'}`} style={{ background: c }} />)}
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-7 w-9 cursor-pointer rounded" aria-label="Custom colour" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Filter column"><select className="input" value={filterCol} onChange={(e) => setFilterCol(e.target.value)}><option value="">None</option>{columns.map((c) => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Contains"><input className="input" value={filterText} onChange={(e) => setFilterText(e.target.value)} disabled={!filterCol} /></Field>
        </div>
      </div>

      <div className="card">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="min-w-0"><h3 className="truncate text-lg font-bold">{title || 'Untitled chart'}</h3><p className="text-xs text-slate-500">{data.length} points{rows.length > data.length ? ` shown of ${rows.length} rows` : ''}</p></div>
          <button className="btn-ghost shrink-0" onClick={download}><Download className="h-4 w-4" />PNG</button>
        </div>
        <div ref={chartRef} className="h-[380px]">
          {data.length ? <ResponsiveContainer width="100%" height="100%">{renderChart()}</ResponsiveContainer>
            : <EmptyState icon={BarChart3} title="No data matches" text="Try a different Y column or clear the filter." />}
        </div>
      </div>
    </div>
  );
}
