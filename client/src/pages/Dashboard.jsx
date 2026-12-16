import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Database, Rows3, Activity, PlusCircle, FileSpreadsheet } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import api, { errMsg } from '../api/axios.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { EmptyState, Spinner } from '../components/ui.jsx';

const ago = (d) => {
  const m = Math.round((Date.now() - new Date(d)) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  if (m < 1440) return `${Math.round(m / 60)} h ago`;
  return new Date(d).toLocaleDateString();
};

export default function Dashboard() {
  const { user } = useAuth();
  const { dark } = useTheme();
  const toast = useToast();
  const [stats, setStats] = useState(null);

  useEffect(() => { api.get('/datasets/stats/summary').then((r) => setStats(r.data)).catch((e) => { toast.error(errMsg(e)); setStats({ totalDatasets: 0, totalRecords: 0, datasets: [], recent: [] }); }); }, []);

  if (!stats) return <div className="grid h-64 place-items-center"><Spinner /></div>;

  const cards = [
    { label: 'Datasets', value: stats.totalDatasets, icon: Database },
    { label: 'Total records', value: stats.totalRecords.toLocaleString(), icon: Rows3 },
    { label: 'Updated this week', value: stats.datasets.filter((d) => Date.now() - new Date(d.updatedAt) < 7 * 864e5).length, icon: Activity },
  ];
  const chartData = stats.datasets.slice(0, 8).map((d) => ({ name: d.name.length > 14 ? d.name.slice(0, 13) + '…' : d.name, records: d.rowCount }));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-3xl font-extrabold tracking-tight">Hello, {user.name.split(' ')[0]}</h1><p className="mt-1 text-slate-500 dark:text-slate-400">Here is what is in your workspace.</p></div>
        <Link to="/datasets/new" className="btn-primary"><PlusCircle className="h-4 w-4" />Add data</Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map(({ label, value, icon: Icon }) => (
          <div key={label} className="card flex items-center gap-4">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-iris-600 text-white"><Icon className="h-5 w-5" /></span>
            <div><p className="text-2xl font-extrabold">{value}</p><p className="text-sm text-slate-500">{label}</p></div>
          </div>
        ))}
      </div>

      {!stats.totalDatasets ? (
        <EmptyState icon={FileSpreadsheet} title="No datasets yet" text="Upload a CSV or Excel file, or type in a few rows, to build your first chart." action={<Link to="/datasets/new" className="btn-primary">Add your first dataset</Link>} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="card lg:col-span-3">
            <h2 className="mb-4 font-bold">Records per dataset</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={dark ? '#2a3563' : '#e2e8f0'} />
                  <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} stroke="#94a3b8" />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} stroke="#94a3b8" />
                  <Tooltip contentStyle={{ borderRadius: 12, border: 'none', background: dark ? '#1a2347' : '#fff', color: dark ? '#e2e8f0' : '#0f172a' }} />
                  <Bar dataKey="records" fill="#0d9488" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="card lg:col-span-2">
            <h2 className="mb-4 font-bold">Recent activity</h2>
            <ul className="space-y-3">
              {stats.recent.map((d) => (
                <li key={d._id}>
                  <Link to={`/datasets/${d._id}`} className="flex items-center justify-between gap-3 rounded-xl p-2 hover:bg-slate-50 dark:hover:bg-ink-800">
                    <span className="min-w-0"><span className="block truncate text-sm font-semibold">{d.name}</span><span className="text-xs text-slate-500">{d.rowCount} rows · {d.source}</span></span>
                    <span className="shrink-0 text-xs text-slate-400">{ago(d.updatedAt)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
