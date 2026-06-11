import { useState, useEffect } from 'react'
import {
  collection, addDoc, updateDoc, deleteDoc,
  doc, onSnapshot, query, orderBy, where, getDocs, serverTimestamp
} from 'firebase/firestore'
import { db } from '../firebase'

export function usePayments() {
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const q = query(collection(db, 'payments'), orderBy('createdAt', 'desc'))
    const unsub = onSnapshot(q, (snap) => {
      setPayments(snap.docs.map(d => ({ id: d.id, ...d.data() })))
      setLoading(false)
    })
    return unsub
  }, [])

  const addPayment = (data) =>
    addDoc(collection(db, 'payments'), { ...data, createdAt: serverTimestamp() })

  const updatePayment = (id, data) =>
    updateDoc(doc(db, 'payments', id), data)

  const deletePayment = (id) =>
    deleteDoc(doc(db, 'payments', id))

  const getMonthPayments = async (year, month) => {
    const q = query(
      collection(db, 'payments'),
      where('year', '==', year),
      where('month', '==', month)
    )
    const snap = await getDocs(q)
    return snap.docs.map(d => ({ id: d.id, ...d.data() }))
  }

  return { payments, loading, addPayment, updatePayment, deletePayment, getMonthPayments }
}
