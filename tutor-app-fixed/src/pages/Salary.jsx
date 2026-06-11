import { useState, useMemo } from 'react'
import { Plus, Pencil, Trash2, ChevronLeft, ChevronRight, Filter } from 'lucide-react'
import { format } from 'date-fns'
import { useStudents } from '../hooks/useStudents'
import { usePayments } from '../hooks/usePayments'
import PaymentModal from '../components/PaymentModal'

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

export default function Salary() {
  const now = new Date()
  const [viewMonth, setViewMonth] = useState(now.getMonth() + 1)
  const [viewYear, setViewYear] = useState(now.getFullYear())
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [filterStatus, setFilterStatus] = useState('all')

  const { students } = useStudents()
  const { payments, addPayment, updatePayment, deletePayment } = usePayments()

  const monthPayments = useMemo(() =>
    payments.filter(p => p.year === viewYear && p.month === viewMonth),
    [payments, viewYear, viewMonth]
  )

  const filtered = filterStatus === 'all' ? monthPayments : monthPayments.filter(p => p.status === filterStatus)

  const stats = useMemo(() => {
    const collected = monthPayments.filter(p => p.status === 'paid').reduce((s, p) => s + (p.amount || 0), 0)
    const pending = monthPayments.filter(p => p.status === 'pending').reduce((s, p) => s + (p.amount || 0), 0)
    const expected = students.reduce((s, st) => s + (st.fee || 0), 0)
    return { collected, pending, expected }
  }, [monthPayments, students])

  const prevMonth = () => {
    if (viewMonth === 1) { setViewMonth(12); setViewYear(y => y - 1) }
    else setViewMonth(m => m - 1)
  }
  const nextMonth = () => {
    if (viewMonth === 12) { setViewMonth(1); setViewYear(y => y + 1) }
    else setViewMonth(m => m + 1)
  }

  const handleSave = (data) => {
    if (editing) return updatePayment(editing.id, data)
    return addPayment(data)
  }

  const handleDelete = async (p) => {
    const s = students.find(s => s.id === p.studentId)
    if (confirm(`Delete payment for ${s?.name || 'this student'}?`)) await deletePayment(p.id)
  }

  const openAdd = () => { setEditing(null); setModalOpen(true) }
  const openEdit = (p) => { setEditing(p); setModalOpen(true) }

  const statusBadge = (status) => {
    if (status === 'paid') return <span className="badge-success">Paid</span>
    if (status === 'pending') return <span className="badge-warning">Pending</span>
    return <span className="badge-accent">Partial</span>
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl text-ink">Payments</h1>
          <p className="text-sm text-slate mt-0.5">Track student fees and salary</p>
        </div>
        <button className="btn-primary" onClick={openAdd}>
          <Plus size={16} /> Record Payment
        </button>
      </div>

      {/* Month nav */}
      <div className="flex items-center gap-2">
        <button onClick={prevMonth} className="btn-secondary px-2"><ChevronLeft size={16} /></button>
        <span className="text-sm font-semibold text-ink w-36 text-center">
          {MONTHS[viewMonth - 1]} {viewYear}
        </span>
        <button onClick={nextMonth} className="btn-secondary px-2"><ChevronRight size={16} /></button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card p-4 text-center">
          <p className="text-xs text-slate mb-1">Expected</p>
          <p className="font-display font-bold text-xl text-ink">BDT {stats.expected.toFixed(0)}</p>
        </div>
        <div className="card p-4 text-center border-success">
          <p className="text-xs text-slate mb-1">Collected</p>
          <p className="font-display font-bold text-xl text-green-600">BDT {stats.collected.toFixed(0)}</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-xs text-slate mb-1">Pending</p>
          <p className="font-display font-bold text-xl text-yellow-600">BDT {stats.pending.toFixed(0)}</p>
        </div>
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        {['all', 'paid', 'pending', 'partial'].map(s => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
              filterStatus === s ? 'bg-accent text-white' : 'bg-white border border-gray-200 text-slate hover:bg-gray-50'
            }`}
          >
            {s === 'all' ? `All (${monthPayments.length})` : s}
          </button>
        ))}
      </div>

      {/* Payments list */}
      {filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="font-medium text-ink mb-1">No payments recorded</p>
          <p className="text-sm text-slate mb-4">Record a payment for {MONTHS[viewMonth-1]} {viewYear}</p>
          <button className="btn-primary mx-auto" onClick={openAdd}><Plus size={16} /> Record Payment</button>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-mist/50">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate">Student</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate hidden sm:table-cell">Subject</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate">Amount</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-slate">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate hidden md:table-cell">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate hidden lg:table-cell">Notes</th>
                  <th className="px-4 py-3 w-16"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(p => {
                  const student = students.find(s => s.id === p.studentId)
                  return (
                    <tr key={p.id} className="hover:bg-mist/30 transition-colors">
                      <td className="px-4 py-3">
                        <p className="text-sm font-medium text-ink">{student?.name || 'Unknown'}</p>
                        <p className="text-xs text-slate sm:hidden">{student?.subject}</p>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate hidden sm:table-cell">{student?.subject || '—'}</td>
                      <td className="px-4 py-3 text-right text-sm font-semibold text-ink">RM {(p.amount || 0).toFixed(2)}</td>
                      <td className="px-4 py-3 text-center">{statusBadge(p.status)}</td>
                      <td className="px-4 py-3 text-sm text-slate hidden md:table-cell">{p.paidDate || '—'}</td>
                      <td className="px-4 py-3 text-xs text-slate hidden lg:table-cell max-w-[140px] truncate">{p.notes || '—'}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1 justify-end">
                          <button onClick={() => openEdit(p)} className="p-1.5 rounded hover:bg-accent-light hover:text-accent transition-colors">
                            <Pencil size={13} />
                          </button>
                          <button onClick={() => handleDelete(p)} className="p-1.5 rounded hover:bg-danger-light hover:text-danger transition-colors">
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <PaymentModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        students={students}
        initial={editing}
      />
    </div>
  )
}
