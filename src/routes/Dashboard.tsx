import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, BarChart, Bar, PieChart, Pie, Cell } from 'recharts'
import { useEffect, useState } from 'react';
import { fetchDashboardStats } from '../services/dashboard';
import type { DashboardStats } from '../services/dashboard';


export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalOngoingBets: null,
    totalSellers: null,
    totalUsers: null,
    totalMoney: null,
  });
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(true);
    fetchDashboardStats().then((data) => {
      setStats(data);
      setLoading(false);
    });
  }, []);

  function ChartCard({ title, children, description }: { title: string; children: React.ReactNode; description?: string }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200/70">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-700">{title}</h3>
        {description && <p className="text-xs text-gray-400">{description}</p>}
      </div>
      <div className="h-64">
        {children}
      </div>
    </div>
  )
}

  // Dynamic chart data based on stats
  const weeklyData = [
    { name: 'Sem 1', gagnants: 0, enCours: stats.totalOngoingBets ?? 0, perdus: 5 },
    { name: 'Sem 2', gagnants: 0, enCours: stats.totalOngoingBets ?? 0, perdus: 6 },
    { name: 'Sem 3', gagnants: 0, enCours: stats.totalOngoingBets ?? 0, perdus: 4 },
    { name: 'Sem 4', gagnants: 0, enCours: stats.totalOngoingBets ?? 0, perdus: 8 },
    { name: 'Sem 5', gagnants: 0, enCours: stats.totalOngoingBets ?? 0, perdus: 9 },
  ];

  const totalsData = [
    { name: 'Gagnants', value: 0 },
    { name: 'En cours', value: stats.totalOngoingBets ?? 0 },
    { name: 'Perdus', value: 0 },
    { name: 'Vendeurs', value: stats.totalSellers ?? 0 },
    { name: 'Utilisateurs', value: stats.totalUsers ?? 0 },
  ];

  const financeData = [
    { name: 'Argent total', value: stats.totalMoney ?? 0 },
    { name: 'À payer', value: 0},
    { name: 'Perdu', value: 0 },
    { name: 'Restant', value: (stats.totalMoney ?? 0) - 23700 - 5120 },
  ];
  const palette = {
    winning: '#F59E0B', // amber-500
    ongoing: '#6366F1', // indigo-500
    lost: '#EF4444',    // red-500
    sellers: '#10B981', // emerald-500
    users: '#0EA5E9',   // sky-500
    money: '#8B5CF6',   // violet-500
    toPay: '#3B82F6',   // blue-500
    lostMoney: '#EF4444',
    left: '#10B981',
  }

  function heroiconUrl(name: string, variant: 'outline' | 'solid' = 'outline', color = 'white') {
  const encoded = encodeURIComponent(color)
  const iconName = variant === 'solid' ? `${name}-solid` : name
  return `https://api.iconify.design/heroicons/${iconName}.svg?color=${encoded}`
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-4 text-lg font-semibold text-gray-800">{children}</h2>
}

function classNames(...classes: Array<string | boolean | undefined>) {
  return classes.filter(Boolean).join(' ')
}

function StatCard({
  label,
  value,
  icon,
  accent = 'from-indigo-500 to-indigo-600',
  trend,
}: {
  label: string
  value: string
  icon: string
  accent?: string
  trend?: { label: string; up?: boolean }
}) {
  return (
    <div className="group rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200/70 transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between">
        <div className={classNames('flex size-10 items-center justify-center rounded-xl text-white bg-gradient-to-br', accent)}>
          <img className="size-6" src={icon} alt="icon" />
        </div>
        {trend && (
          <span
            className={classNames(
              'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium',
              trend.up ? 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/60' : 'bg-rose-50 text-rose-600 ring-1 ring-rose-200/60'
            )}
          >
            <img
              className="size-3"
              src={heroiconUrl(trend.up ? 'arrow-trending-up' : 'arrow-trending-down', 'outline', trend.up ? '#059669' : '#E11D48')}
              alt="trend"
            />
            {trend.label}
          </span>
        )}
      </div>
      <p className="mt-4 text-2xl font-semibold tracking-tight text-gray-900">{value}</p>
      <p className="mt-1 text-sm text-gray-500">{label}</p>
    </div>
  )
}


  return (
    <div className="space-y-8">
      <section>
        <SectionTitle>Betting Overview</SectionTitle>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          <StatCard label="Paris gagnants" value="0" trend={{ label: '+12%', up: true }} icon={heroiconUrl('trophy', 'solid', 'white')} accent="from-amber-500 to-yellow-600" />
          <StatCard label="Reçus perdus" value="0" trend={{ label: '-5%', up: false }} icon={heroiconUrl('x-circle', 'outline', 'white')} accent="from-rose-500 to-red-600" />
          <StatCard label="Paris en cours" value={loading || stats.totalOngoingBets == null ? '...' : String(stats.totalOngoingBets)} icon={heroiconUrl('clock', 'outline', 'white')} accent="from-indigo-500 to-indigo-600" />
          <StatCard label="Vendeurs totaux" value={loading || stats.totalSellers == null ? '...' : String(stats.totalSellers)} icon={heroiconUrl('shopping-bag', 'outline', 'white')} accent="from-emerald-500 to-green-600" />
          <StatCard label="Utilisateurs totaux" value={loading || stats.totalUsers == null ? '...' : String(stats.totalUsers)} icon={heroiconUrl('users', 'outline', 'white')} accent="from-sky-500 to-blue-600" />
        </div>
      </section>

      <section>
        <SectionTitle>Financial Overview</SectionTitle>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Argent total" value={loading || stats.totalMoney == null ? '...' : `HTG ${String(stats.totalMoney)}`} icon={heroiconUrl('banknotes', 'outline', 'white')} accent="from-violet-500 to-purple-600" />
          <StatCard label="Total à payer" value="HTG 0" icon={heroiconUrl('receipt-percent', 'outline', 'white')} accent="from-indigo-500 to-blue-600" />
          <StatCard label="Total perdu" value="HTG 0" icon={heroiconUrl('fire', 'outline', 'white')} accent="from-rose-500 to-red-600" />
          <StatCard label="Total restant" value={loading || stats.totalMoney == null ? '...' : `HTG ${String(stats.totalMoney)}`} icon={heroiconUrl('eye', 'outline', 'white')} accent="from-emerald-500 to-green-600" />
        </div>
      </section>
      {/* Charts Section */}
      <section>
        <SectionTitle>Analytics</SectionTitle>
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <ChartCard title="Tendance hebdomadaire des paris" description="Gagnants vs En cours vs Perdus">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradGagnants" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={palette.winning} stopOpacity={0.4}/>
                    <stop offset="95%" stopColor={palette.winning} stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="gradEnCours" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={palette.ongoing} stopOpacity={0.4}/>
                    <stop offset="95%" stopColor={palette.ongoing} stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="gradPerdus" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={palette.lost} stopOpacity={0.4}/>
                    <stop offset="95%" stopColor={palette.lost} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="name" tick={{ fill: '#6B7280', fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#E5E7EB' }} />
                <YAxis tick={{ fill: '#6B7280', fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#E5E7EB' }} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB' }} />
                <Legend />
                <Area type="monotone" dataKey="gagnants" name="Gagnants" stroke={palette.winning} fill="url(#gradGagnants)" strokeWidth={2} />
                <Area type="monotone" dataKey="enCours" name="En cours" stroke={palette.ongoing} fill="url(#gradEnCours)" strokeWidth={2} />
                <Area type="monotone" dataKey="perdus" name="Perdus" stroke={palette.lost} fill="url(#gradPerdus)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Aperçu des totaux" description="Répartition par catégorie">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={totalsData} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="name" tick={{ fill: '#6B7280', fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#E5E7EB' }} />
                <YAxis tick={{ fill: '#6B7280', fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#E5E7EB' }} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB' }} />
                <Bar dataKey="value" radius={[8, 8, 0, 0]} name="Valeur">
                  <Cell fill={palette.winning} />
                  <Cell fill={palette.ongoing} />
                  <Cell fill={palette.lost} />
                  <Cell fill={palette.sellers} />
                  <Cell fill={palette.users} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Répartition financière" description="Argent, À payer, Perdu, Restant">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB' }} />
                <Legend />
                <Pie data={financeData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3}>
                  <Cell fill={palette.money} />
                  <Cell fill={palette.toPay} />
                  <Cell fill={palette.lostMoney} />
                  <Cell fill={palette.left} />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      </section>
    </div>
  )
}

export default Dashboard;
