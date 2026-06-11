import { useState, useEffect } from 'react'
import {
  collection, addDoc, updateDoc, deleteDoc,
  doc, onSnapshot, query, orderBy, serverTimestamp
} from 'firebase/firestore'
import { db } from '../firebase'

export function useStudents() {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const q = query(collection(db, 'students'), orderBy('createdAt', 'desc'))
    const unsub = onSnapshot(q, (snap) => {
      setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() })))
      setLoading(false)
    })
    return unsub
  }, [])

  const addStudent = (data) =>
    addDoc(collection(db, 'students'), { ...data, createdAt: serverTimestamp() })

  const updateStudent = (id, data) =>
    updateDoc(doc(db, 'students', id), data)

  const deleteStudent = (id) =>
    deleteDoc(doc(db, 'students', id))

  return { students, loading, addStudent, updateStudent, deleteStudent }
}
