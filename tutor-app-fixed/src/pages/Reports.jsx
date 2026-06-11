import { useState } from 'react'
import { FileBarChart2, Download, ChevronLeft, ChevronRight } from 'lucide-react'
import { format, getDaysInMonth } from 'date-fns'
import { useStudents } from '../hooks/useStudents'
import { usePayments } from '../hooks/usePayments'
import { useAttendance } from '../hooks/useAttendance'
import { generateMonthlyReport } from '../utils/pdfReport'

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']

export default function Reports() {
  const now = new Date()
  const [viewMonth, setViewMonth] = useState(now.getMonth() + 1)
  const [viewYear, setViewYear] = useState(now.getFullYear())
  const [generating, setGenerating] = useState(false)

  const yearMonth = `${viewYear}-${String(viewMonth).padStart(2, '0')}`
  const { students } = useStudents()
  const { payments } = usePayments()
  const { getMonthAttendance } = useAttendance(yearMonth)

  const prevMonth = () => {
    if (viewMonth === 1) { setViewMonth(12); setViewYear(y => y - 1) }
    else setViewMonth(m => m - 1)
  }
  const nextMonth = () => {
    if (viewMonth === 12) { setViewMonth(1); setViewYear(y => y + 1) }
    else setViewMonth(m => m + 1)
  }

  const handleGenerate = async () => {
    setGenerating(true)
    try {
      const attendance = await getMonthAttendance(yearMonth)
      generateMonthlyReport({
        students,
        attendance,
        payments,
        year: viewYear,
        month: viewMonth,
      })
    } catch (err) {
      alert('Error generating report: ' + err.message)
    } finally {
      setGenerating(false)
    }
  }

  const monthPayments = payments.filter(p => p.year === viewYear && p.month === viewMonth)
  const collected = monthPayments.filter(p => p.status === 'paid').reduce((s, p) => s + (p.amount || 0), 0)
  const expected = students.reduce((s, st) => s + (st.fee || 0), 0)
  const daysInMonth = getDaysInMonth(new Date(viewYear, viewMonth - 1))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl text-ink">Reports</h1>
        <p className="text-sm text-slate mt-0.5">Generate and download monthly PDF reports</p>
      </div>

      {/* Month picker */}
      <div className="card p-6">
        <h2 className="font-display font-semibold text-base mb-4">Select Month</h2>
        <div className="flex items-center gap-3 mb-6">
          <button onClick={prevMonth} className="btn-secondary px-2"><ChevronLeft size={16} /></button>
          <span className="text-base font-bold text-ink w-44 text-center">{MONTHS[viewMonth - 1]} {viewYear}</span>
          <button onClick={nextMonth} className="btn-secondary px-2"><ChevronRight size={16} /></button>
        </div>

        {/* Preview stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { label: 'Students', value: students.length },
            { label: 'Days in Month', value: daysInMonth },
            { label: 'Payments Recorded', value: monthPayments.length },
            { label: 'Collected', value: `RM ${collected.toFixed(0)}` },
          ].map(({ label, value }) => (
            <div key={label} className="bg-mist rounded-xl p-3 text-center">
              <p className="font-display font-bold text-xl text-ink">{value}</p>
              <p className="text-xs text-slate mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {/* Report contents */}
        <div className="bg-accent-light rounded-xl p-4 mb-5">
          <p className="text-sm font-semibold text-ink mb-2">What's included in the report:</p>
          <ul className="space-y-1">
            {[
              'Summary: total students, fees collected vs expected',
              'Attendance table: present/absent counts & percentage per student',
              'Payment records: fee, amount paid, date, and status per student',
              'Professional PDF layout, ready to save or print',
            ].map(item => (
              <li key={item} className="text-xs text-slate flex items-start gap-2">
                <span className="text-accent mt-0.5">✓</span> {item}
              </li>
            ))}
          </ul>
        </div>

        <button
          className="btn-primary w-full justify-center py-3 text-base"
          onClick={handleGenerate}
          disabled={generating || students.length === 0}
        >
          <Download size={18} />
          {generating ? 'Generating PDF…' : `Download ${MONTHS[viewMonth - 1]} ${viewYear} Report`}
        </button>

        {students.length === 0 && (
          <p className="text-center text-xs text-slate mt-3">Add students first to generate a report.</p>
        )}
      </div>

      {/* All months overview */}
      <div className="card">
        <div className="px-5 pt-5 pb-3 border-b border-gray-100">
          <h2 className="font-display font-semibold text-base">Quick Generate — Past Months</h2>
          <p className="text-xs text-slate mt-0.5">Click any month to generate that report</p>
        </div>
        <div className="p-5 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {Array.from({ length: 12 }, (_, i) => {
            const m = now.getMonth() - i
            const d = new Date(now.getFullYear(), m, 1)
            const mo = d.getMonth() + 1
            const yr = d.getFullYear()
            const count = payments.filter(p => p.year === yr && p.month === mo).length
            return (
              <button
                key={i}
                onClick={() => { setViewMonth(mo); setViewYear(yr) }}
                className={`p-3 rounded-xl text-left border transition-colors ${
                  mo === viewMonth && yr === viewYear
                    ? 'bg-accent-light border-accent text-accent'
                    : 'bg-white border-gray-100 hover:bg-mist'
                }`}
              >
                <p className="text-sm font-semibold">{format(d, 'MMM yyyy')}</p>
                <p className="text-xs text-slate mt-0.5">{count} payment{count !== 1 ? 's' : ''}</p>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
