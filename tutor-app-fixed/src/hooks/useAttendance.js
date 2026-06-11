import { useState, useEffect } from 'react'
import {
  collection, doc, setDoc, onSnapshot, query, where, getDocs
} from 'firebase/firestore'
import { db } from '../firebase'
import { format } from 'date-fns'

export function useAttendance(yearMonth) {
  const [attendance, setAttendance] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!yearMonth) return
    const ref = collection(db, 'attendance', yearMonth, 'records')
    const unsub = onSnapshot(ref, (snap) => {
      const data = {}
      snap.docs.forEach(d => { data[d.id] = d.data() })
      setAttendance(data)
      setLoading(false)
    })
    return unsub
  }, [yearMonth])

  // attendanceKey = "studentId_YYYY-MM-DD"
  const markAttendance = async (studentId, date, status) => {
    const ym = format(new Date(date), 'yyyy-MM')
    const key = `${studentId}_${date}`
    await setDoc(doc(db, 'attendance', ym, 'records', key), {
      studentId,
      date,
      status, // 'present' | 'absent' | 'holiday'
      updatedAt: new Date().toISOString(),
    })
  }

  const getMonthAttendance = async (ym) => {
    const ref = collection(db, 'attendance', ym, 'records')
    const snap = await getDocs(ref)
    const data = {}
    snap.docs.forEach(d => { data[d.id] = d.data() })
    return data
  }

  return { attendance, loading, markAttendance, getMonthAttendance }
}
