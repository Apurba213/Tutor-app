import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { format, getDaysInMonth } from 'date-fns'

export function generateMonthlyReport({ students, attendance, payments, year, month }) {
  const doc = new jsPDF()
  const monthName = format(new Date(year, month - 1), 'MMMM yyyy')
  const daysInMonth = getDaysInMonth(new Date(year, month - 1))

  // ── Header ──────────────────────────────────────────────
  doc.setFillColor(91, 106, 240)
  doc.rect(0, 0, 210, 28, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(18)
  doc.setFont('helvetica', 'bold')
  doc.text('TutorDesk — Monthly Report', 14, 13)
  doc.setFontSize(11)
  doc.setFont('helvetica', 'normal')
  doc.text(monthName, 14, 22)
  doc.text(`Generated: ${format(new Date(), 'dd MMM yyyy')}`, 140, 22)
  doc.setTextColor(0, 0, 0)

  let y = 36

  // ── Summary stats ───────────────────────────────────────
  const totalStudents = students.length
  const monthPayments = payments.filter(p => p.year === year && p.month === month)
  const totalCollected = monthPayments.filter(p => p.status === 'paid').reduce((s, p) => s + (p.amount || 0), 0)
  const totalPending = monthPayments.filter(p => p.status === 'pending').reduce((s, p) => s + (p.amount || 0), 0)

  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  doc.text('Summary', 14, y); y += 5
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.text(`Total Students: ${totalStudents}`, 14, y)
  doc.text(`Fees Collected: BDT ${totalCollected.toFixed(2)}`, 80, y)
  doc.text(`Fees Pending: BDT ${totalPending.toFixed(2)}`, 150, y)
  y += 10

  // ── Attendance table ────────────────────────────────────
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.text('Attendance Summary', 14, y); y += 4

  const attendanceRows = students.map(s => {
    let present = 0, absent = 0
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month).padStart(2,'0')}-${String(d).padStart(2,'0')}`
      const key = `${s.id}_${dateStr}`
      const rec = attendance[key]
      if (rec?.status === 'present') present++
      else if (rec?.status === 'absent') absent++
    }
    const total = present + absent
    const pct = total > 0 ? Math.round((present / total) * 100) : 0
    return [s.name, s.subject || '-', present, absent, total, `${pct}%`]
  })

  autoTable(doc, {
    startY: y,
    head: [['Student', 'Subject', 'Present', 'Absent', 'Total Classes', 'Attendance %']],
    body: attendanceRows,
    theme: 'striped',
    headStyles: { fillColor: [91, 106, 240], fontSize: 9 },
    bodyStyles: { fontSize: 8 },
    margin: { left: 14, right: 14 },
  })

  y = doc.lastAutoTable.finalY + 10

  // ── Payment table ───────────────────────────────────────
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.text('Payment Records', 14, y); y += 4

  const paymentRows = students.map(s => {
    const p = monthPayments.find(p => p.studentId === s.id)
    return [
      s.name,
      s.subject || '-',
      `BDT ${(s.fee || 0).toFixed(2)}`,
      p ? `BDT ${(p.amount || 0).toFixed(2)}` : 'BDT 0.00',
      p ? (p.paidDate || '-') : '-',
      p ? p.status.toUpperCase() : 'NOT RECORDED',
    ]
  })

  autoTable(doc, {
    startY: y,
    head: [['Student', 'Subject', 'Monthly Fee', 'Paid', 'Date', 'Status']],
    body: paymentRows,
    theme: 'striped',
    headStyles: { fillColor: [91, 106, 240], fontSize: 9 },
    bodyStyles: { fontSize: 8 },
    margin: { left: 14, right: 14 },
    didParseCell: (data) => {
      if (data.column.index === 5 && data.section === 'body') {
        const v = data.cell.raw
        if (v === 'PAID') data.cell.styles.textColor = [21, 128, 61]
        else if (v === 'PENDING') data.cell.styles.textColor = [180, 83, 9]
        else data.cell.styles.textColor = [185, 28, 28]
      }
    },
  })

  // ── Footer ──────────────────────────────────────────────
  const pageCount = doc.internal.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(150)
    doc.text(`TutorDesk — ${monthName} Report  |  Page ${i} of ${pageCount}`, 14, 290)
  }

  doc.save(`TutorDesk_Report_${monthName.replace(' ', '_')}.pdf`)
}
