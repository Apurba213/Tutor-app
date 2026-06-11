import { useState, useMemo } from 'react'
import { ChevronLeft, ChevronRight, Check, X, Minus } from 'lucide-react'
import { format, getDaysInMonth, startOfMonth, getDay } from 'date-fns'
import { useStudents } from '../hooks/useStudents'
import { useAttendance } from '../hooks/useAttendance'

const STATUS = {
  present: { label: 'P', color: 'bg-success text-white', full: 'Present' },
  absent:  { label: 'A', color: 'bg-danger text-white', full: 'Absent' },
  holiday: { label: 'H', color: 'bg-warning text-white', full: 'Holiday' },
  none:    { label: '·', color: 'bg-gray-100 text-gray-400', full: 'Not marked' },
}

export default function Attendance() {
  const now = new Date()
  const [viewDate, setViewDate] = useState(now)
  const [selectedDay, setSelectedDay] = useState(now.getDate())
  const [saving, setSaving] = useState(false)

  const yearMonth = format(viewDate, 'yyyy-MM')
  const { students, loading: loadingS } = useStudents()
  const { attendance, loading: loadingA, markAttendance } = useAttendance(yearMonth)

  const daysInMonth = getDaysInMonth(viewDate)
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1)

  const prevMonth = () => setViewDate(d => new Date(d.getFullYear(), d.getMonth() - 1, 1))
  const nextMonth = () => setViewDate(d => new Date(d.getFullYear(), d.getMonth() + 1, 1))

  const getStatus = (studentId, day) => {
    const dateStr = `${yearMonth}-${String(day).padStart(2,'0')}`
    const key = `${studentId}_${dateStr}`
    return attendance[key]?.status || 'none'
  }

  const cycleStatus = async (studentId, day) => {
    const dateStr = `${yearMonth}-${String(day).padStart(2,'0')}`
    const current = getStatus(studentId, day)
    const next = current === 'none' ? 'present' : current === 'present' ? 'absent' : current === 'absent' ? 'holiday' : 'none'
    if (next === 'none') return // can't un-mark easily, just skip
    setSaving(true)
    try {
      await markAttendance(studentId, dateStr, next === 'none' ? 'present' : next)
    } finally {
      setSaving(false)
    }
  }

  const markAll = async (day, status) => {
    setSaving(true)
    const dateStr = `${yearMonth}-${String(day).padStart(2,'0')}`
    try {
      await Promise.all(students.map(s => markAttendance(s.id, dateStr, status)))
    } finally {
      setSaving(false)
    }
  }

  // Summary for selected day
  const daySummary = useMemo(() => {
    const dateStr = `${yearMonth}-${String(selectedDay).padStart(2,'0')}`
    let present = 0, absent = 0, holiday = 0, none = 0
    students.forEach(s => {
      const key = `${s.id}_${dateStr}`
      const st = attendance[key]?.status || 'none'
      if (st === 'present') present++
      else if (st === 'absent') absent++
      else if (st === 'holiday') holiday++
      else none++
    })
    return { present, absent, holiday, none }
  }, [attendance, selectedDay, students, yearMonth])

  const loading = loadingS || loadingA

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl text-ink">Attendance</h1>
          <p className="text-sm text-slate mt-0.5">Tap a cell to cycle: Present → Absent → Holiday</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={prevMonth} className="btn-secondary px-2"><ChevronLeft size={16} /></button>
          <span className="text-sm font-semibold text-ink w-32 text-center">{format(viewDate, 'MMMM yyyy')}</span>
          <button onClick={nextMonth} className="btn-secondary px-2"><ChevronRight size={16} /></button>
        </div>
      </div>

      {/* Legend + day summary */}
      <div className="card p-4 flex flex-wrap items-center gap-4">
        {Object.entries(STATUS).map(([k, v]) => (
          <div key={k} className="flex items-center gap-1.5 text-xs text-slate">
            <span className={`w-5 h-5 rounded flex items-center justify-center text-xs font-bold ${v.color}`}>{v.label}</span>
            {v.full}
          </div>
        ))}
        <div className="ml-auto text-xs text-slate">
          <span className="font-medium text-ink">Day {selectedDay}: </span>
          {daySummary.present}P · {daySummary.absent}A · {daySummary.holiday}H · {daySummary.none} unmarked
        </div>
        {saving && <span className="text-xs text-accent animate-pulse">Saving…</span>}
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
      ) : students.length === 0 ? (
        <div className="card p-12 text-center text-sm text-slate">
          Add students first to track attendance.
        </div>
      ) : (
        <>
          {/* Desktop: full grid */}
          <div className="card overflow-x-auto hidden sm:block">
            <table className="min-w-full text-xs">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="sticky left-0 bg-white px-4 py-3 text-left font-semibold text-slate w-36 z-10">Student</th>
                  {days.map(d => (
                    <th
                      key={d}
                      className={`px-1 py-2 text-center font-medium min-w-[28px] cursor-pointer select-none ${d === selectedDay ? 'text-accent' : 'text-slate'}`}
                      onClick={() => setSelectedDay(d)}
                    >
                      {d}
                    </th>
                  ))}
                  <th className="px-3 py-3 text-right font-semibold text-slate">%</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {students.map(s => {
                  let present = 0, total = 0
                  return (
                    <tr key={s.id} className="hover:bg-mist/50">
                      <td className="sticky left-0 bg-white px-4 py-2 font-medium text-ink whitespace-nowrap z-10">
                        <div className="truncate max-w-[130px]">{s.name}</div>
                        <div className="text-slate font-normal">{s.subject}</div>
                      </td>
                      {days.map(d => {
                        const st = getStatus(s.id, d)
                        if (st === 'present') { present++; total++ }
                        else if (st === 'absent') total++
                        const v = STATUS[st]
                        return (
                          <td key={d} className="px-1 py-2 text-center">
                            <button
                              onClick={() => cycleStatus(s.id, d)}
                              className={`w-6 h-6 rounded text-xs font-bold transition-all hover:scale-110 ${v.color}`}
                              title={`${s.name} - Day ${d}: ${v.full}`}
                            >
                              {v.label}
                            </button>
                          </td>
                        )
                      })}
                      <td className="px-3 py-2 text-right font-semibold text-ink">
                        {total > 0 ? `${Math.round((present/total)*100)}%` : '—'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile: day-by-day view */}
          <div className="sm:hidden space-y-3">
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              {days.map(d => (
                <button
                  key={d}
                  onClick={() => setSelectedDay(d)}
                  className={`flex-shrink-0 w-9 h-9 rounded-xl text-xs font-semibold transition-colors ${d === selectedDay ? 'bg-accent text-white' : 'bg-white text-slate border border-gray-200'}`}
                >
                  {d}
                </button>
              ))}
            </div>

            <div className="flex gap-2 mb-2">
              <button onClick={() => markAll(selectedDay, 'present')} className="btn-secondary flex-1 justify-center text-green-700 border-green-200">
                <Check size={14} /> All Present
              </button>
              <button onClick={() => markAll(selectedDay, 'absent')} className="btn-secondary flex-1 justify-center text-red-600 border-red-200">
                <X size={14} /> All Absent
              </button>
              <button onClick={() => markAll(selectedDay, 'holiday')} className="btn-secondary flex-1 justify-center text-yellow-700 border-yellow-200">
                <Minus size={14} /> Holiday
              </button>
            </div>

            <div className="card divide-y divide-gray-50">
              {students.map(s => {
                const st = getStatus(s.id, selectedDay)
                const v = STATUS[st]
                return (
                  <div key={s.id} className="flex items-center justify-between px-4 py-3">
                    <div>
                      <p className="text-sm font-medium text-ink">{s.name}</p>
                      <p className="text-xs text-slate">{s.subject}</p>
                    </div>
                    <button
                      onClick={() => cycleStatus(s.id, selectedDay)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${v.color}`}
                    >
                      {v.full}
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
