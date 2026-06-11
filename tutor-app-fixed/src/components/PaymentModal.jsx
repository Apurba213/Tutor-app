import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { format } from 'date-fns'

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']

export default function PaymentModal({ open, onClose, onSave, students, initial }) {
  const now = new Date()
  const empty = {
    studentId: '',
    amount: '',
    month: now.getMonth() + 1,
    year: now.getFullYear(),
    paidDate: format(now, 'yyyy-MM-dd'),
    status: 'paid',
    notes: '',
  }
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (initial) {
      setForm({ ...empty, ...initial })
    } else {
      setForm(empty)
    }
  }, [initial, open])

  if (!open) return null
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  // Auto-fill fee when student changes
  const handleStudentChange = (id) => {
    set('studentId', id)
    const s = students.find(s => s.id === id)
    if (s?.fee) set('amount', s.fee)
  }

  const handleSave = async () => {
    if (!form.studentId) return alert('Please select a student')
    if (!form.amount) return alert('Amount is required')
    setSaving(true)
    try {
      await onSave({ ...form, amount: parseFloat(form.amount) || 0, month: parseInt(form.month), year: parseInt(form.year) })
      onClose()
    } finally {
      setSaving(false)
    }
  }

  const years = [now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="card w-full max-w-md">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="font-display font-bold text-lg">{initial ? 'Edit Payment' : 'Record Payment'}</h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100"><X size={18} /></button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="label">Student *</label>
            <select className="input" value={form.studentId} onChange={e => handleStudentChange(e.target.value)}>
              <option value="">— Select student —</option>
              {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.subject})</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Month</label>
              <select className="input" value={form.month} onChange={e => set('month', e.target.value)}>
                {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Year</label>
              <select className="input" value={form.year} onChange={e => set('year', e.target.value)}>
                {years.map(y => <option key={y}>{y}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Amount (BDT)</label>
              <input className="input" type="number" value={form.amount} onChange={e => set('amount', e.target.value)} placeholder="0.00" />
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
                <option value="partial">Partial</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label">Date Paid</label>
            <input className="input" type="date" value={form.paidDate} onChange={e => set('paidDate', e.target.value)} />
          </div>
          <div>
            <label className="label">Notes</label>
            <input className="input" value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Optional notes…" />
          </div>
        </div>
        <div className="flex justify-end gap-2 px-5 pb-5">
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : initial ? 'Save Changes' : 'Record Payment'}
          </button>
        </div>
      </div>
    </div>
  )
}
