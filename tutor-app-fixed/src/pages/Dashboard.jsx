import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Users, CalendarCheck, Wallet, TrendingUp, ArrowRight, AlertCircle } from 'lucide-react'
import { format } from 'date-fns'
import { useStudents } from '../hooks/useStudents'
import { usePayments } from '../hooks/usePayments'

function StatCard({ icon: Icon, label, value, sub, color = 'accent' }) {
  const colors = {
    accent: 'bg-accent-light text-accent',
    success: 'bg-success-light text-green-600',
    warning: 'bg-warning-light text-yellow-600',
    danger: 'bg-danger-light text-red-600',
  }
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-slate mb-1">{label}</p>
          <p className="font-display font-bold text-2xl text-ink">{value}</p>
          {sub && <p className="text-xs text-slate mt-1">{sub}</p>}
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colors[color]}`}>
          <Icon size={20} />
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { students, loading: loadingS } = useStudents()
  const { payments, loading: loadingP } = usePayments()

  const now = new Date()
  const currentMonth = now.getMonth() + 1
  const currentYear = now.getFullYear()
  const monthName = format(now, 'MMMM yyyy')

  const stats = useMemo(() => {
    const monthPayments = payments.filter(p => p.year === currentYear && p.month === currentMonth)
    const collected = monthPayments.filter(p => p.status === 'paid').reduce((s, p) => s + (p.amount || 0), 0)
    const pending = monthPayments.filter(p => p.status === 'pending').reduce((s, p) => s + (p.amount || 0), 0)
    const expectedTotal = students.reduce((s, st) => s + (st.fee || 0), 0)

    // Students not paid this month
    const paidIds = new Set(monthPayments.filter(p => p.status === 'paid').map(p => p.studentId))
    const unpaid = students.filter(s => !paidIds.has(s.id))

    return { collected, pending, expectedTotal, unpaid, monthPayments }
  }, [students, payments, currentMonth, currentYear])

  if (loadingS || loadingP) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-display font-bold text-2xl text-ink">Dashboard</h1>
        <p className="text-sm text-slate mt-0.5">{monthName} overview</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total Students" value={students.length} sub="Active students" color="accent" />
        <StatCard icon={Wallet} label="Collected" value={`BDT ${stats.collected.toFixed(0)}`} sub={`of BDT ${stats.expectedTotal.toFixed(0)} expected`} color="success" />
        <StatCard icon={AlertCircle} label="Pending Fees" value={`BDT ${stats.pending.toFixed(0)}`} sub={`${stats.unpaid.length} students unpaid`} color="warning" />
        <StatCard icon={TrendingUp} label="Payments This Month" value={stats.monthPayments.length} sub="Transactions recorded" color="accent" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Students unpaid */}
        <div className="card">
          <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-gray-50">
            <h2 className="font-display font-semibold text-base">Unpaid This Month</h2>
            <Link to="/salary" className="text-xs text-accent hover:underline flex items-center gap-1">
              Manage <ArrowRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {stats.unpaid.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-slate">
                🎉 All students paid for {monthName}!
              </div>
            ) : stats.unpaid.map(s => (
              <div key={s.id} className="flex items-center justify-between px-5 py-3">
                <div>
                  <p className="text-sm font-medium text-ink">{s.name}</p>
                  <p className="text-xs text-slate">{s.subject} · {s.grade}</p>
                </div>
                <span className="badge-warning">BDT {(s.fee || 0).toFixed(0)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent payments */}
        <div className="card">
          <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-gray-50">
            <h2 className="font-display font-semibold text-base">Recent Payments</h2>
            <Link to="/salary" className="text-xs text-accent hover:underline flex items-center gap-1">
              All <ArrowRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {payments.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-slate">
                No payments recorded yet.
              </div>
            ) : payments.slice(0, 6).map(p => {
              const student = students.find(s => s.id === p.studentId)
              return (
                <div key={p.id} className="flex items-center justify-between px-5 py-3">
                  <div>
                    <p className="text-sm font-medium text-ink">{student?.name || 'Unknown'}</p>
                    <p className="text-xs text-slate">{p.paidDate} · {student?.subject}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-ink">BDT {(p.amount || 0).toFixed(0)}</p>
                    <span className={p.status === 'paid' ? 'badge-success' : p.status === 'pending' ? 'badge-warning' : 'badge-accent'}>
                      {p.status}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { to: '/students', label: 'Manage Students', desc: 'Add or edit student profiles', icon: Users },
          { to: '/attendance', label: 'Mark Attendance', desc: 'Record today\'s attendance', icon: CalendarCheck },
          { to: '/reports', label: 'Generate Report', desc: 'Download monthly PDF report', icon: TrendingUp },
        ].map(({ to, label, desc, icon: Icon }) => (
          <Link key={to} to={to} className="card p-4 flex items-center gap-3 hover:shadow-md transition-shadow group">
            <div className="w-10 h-10 bg-accent-light rounded-xl flex items-center justify-center text-accent flex-shrink-0">
              <Icon size={18} />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink group-hover:text-accent transition-colors">{label}</p>
              <p className="text-xs text-slate truncate">{desc}</p>
            </div>
            <ArrowRight size={14} className="ml-auto text-slate group-hover:text-accent transition-colors flex-shrink-0" />
          </Link>
        ))}
      </div>
    </div>
  )
}
