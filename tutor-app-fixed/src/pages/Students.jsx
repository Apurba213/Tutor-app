import { useState } from 'react'
import { Plus, Search, Pencil, Trash2, Phone, BookOpen, School } from 'lucide-react'
import { useStudents } from '../hooks/useStudents'
import StudentModal from '../components/StudentModal'

export default function Students() {
  const { students, loading, addStudent, updateStudent, deleteStudent } = useStudents()
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)

  const filtered = students.filter(s =>
    s.name?.toLowerCase().includes(search.toLowerCase()) ||
    s.subject?.toLowerCase().includes(search.toLowerCase()) ||
    s.grade?.toLowerCase().includes(search.toLowerCase())
  )

  const handleSave = (data) => {
    if (editing) return updateStudent(editing.id, data)
    return addStudent(data)
  }

  const handleDelete = async (s) => {
    if (confirm(`Delete ${s.name}? This cannot be undone.`)) await deleteStudent(s.id)
  }

  const openAdd = () => { setEditing(null); setModalOpen(true) }
  const openEdit = (s) => { setEditing(s); setModalOpen(true) }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl text-ink">Students</h1>
          <p className="text-sm text-slate mt-0.5">{students.length} student{students.length !== 1 ? 's' : ''} enrolled</p>
        </div>
        <button className="btn-primary" onClick={openAdd}>
          <Plus size={16} /> Add Student
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate" />
        <input
          className="input pl-9"
          placeholder="Search by name, subject or grade…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="w-12 h-12 bg-accent-light rounded-xl flex items-center justify-center mx-auto mb-3">
            <BookOpen size={20} className="text-accent" />
          </div>
          <p className="font-medium text-ink mb-1">{search ? 'No students found' : 'No students yet'}</p>
          <p className="text-sm text-slate mb-4">{search ? 'Try a different search' : 'Add your first student to get started'}</p>
          {!search && <button className="btn-primary mx-auto" onClick={openAdd}><Plus size={16} /> Add Student</button>}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(s => (
            <div key={s.id} className="card p-4 hover:shadow-md transition-shadow">
              {/* Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-accent-light flex items-center justify-center font-display font-bold text-accent text-sm flex-shrink-0">
                    {s.name?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-ink text-sm">{s.name}</p>
                    <p className="text-xs text-slate">{s.grade}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(s)} className="p-1.5 rounded-lg hover:bg-accent-light hover:text-accent transition-colors">
                    <Pencil size={14} />
                  </button>
                  <button onClick={() => handleDelete(s)} className="p-1.5 rounded-lg hover:bg-danger-light hover:text-danger transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {/* Details */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs text-slate">
                  <BookOpen size={12} />
                  <span>{s.subject}</span>
                  {s.fee > 0 && <span className="ml-auto font-semibold text-ink">BDT {(s.fee).toFixed(0)}/mo</span>}
                </div>
                {s.school && (
                  <div className="flex items-center gap-2 text-xs text-slate">
                    <School size={12} />
                    <span className="truncate">{s.school}</span>
                  </div>
                )}
                {(s.phone || s.parentPhone) && (
                  <div className="flex items-center gap-2 text-xs text-slate">
                    <Phone size={12} />
                    <span>{s.phone || s.parentPhone}</span>
                  </div>
                )}
                {s.parentName && (
                  <div className="text-xs text-slate">Parent: {s.parentName}</div>
                )}
              </div>

              {s.notes && (
                <p className="mt-3 text-xs text-slate bg-mist rounded-lg px-3 py-2 line-clamp-2">{s.notes}</p>
              )}
            </div>
          ))}
        </div>
      )}

      <StudentModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        initial={editing}
      />
    </div>
  )
}
