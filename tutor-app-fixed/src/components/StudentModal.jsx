import { useState, useEffect } from 'react'
import { X } from 'lucide-react'

const SUBJECTS = ['Mathematics','English','Science','History','Physics','Chemistry','Biology','Additional Mathematics','Higher Mathematics','Other']

const GRADES = ['Class 1','Class 2','Class 3','Class 4','Class 5','Class 6','Class 7','Class 8','Class 9','Class 10','SSC Candidate','HSC Candidate','HSC 1st Year','HSC 2nd Year','O Level','A Level']
const CURRICULUMS = ['Bangla Medium','English Version','English Medium','British Curriculum']
export default function StudentModal({
  open,
  onClose,
  onSave,
  initial
}) {
  const empty = {
    name: '',
    phone: '',
    parentName: '',
    parentPhone: '',
    subjects: [],
    curriculum: 'Bangla Medium',
    grade: 'Class 1',
    school: '',
    fee: '',
    notes: ''
  }
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)
  useEffect(() => {
    setForm(
      initial
        ? {
            ...empty,
            ...initial,
            subjects:
              initial.subjects ||
              (initial.subject ? [initial.subject] : [])
          }
        : empty
    )
  }, [initial, open])
  if (!open) return null
  const set = (key, value) => {
    setForm(prev => ({
      ...prev,
      [key]: value
    }))
  }
  const handleSave = async () => {
    if (!form.name.trim()) {
      return alert('Student name is required')
    }
    if (form.subjects.length === 0) {
      return alert('Please select at least one subject')
    }
    setSaving(true)
    try {
      await onSave({
        ...form,
        fee: parseFloat(form.fee) || 0
      })
      onClose()
    } finally {
      setSaving(false)
    }
  }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="card w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="font-display font-bold text-lg">
            {initial ? 'Edit Student' : 'Add Student'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-gray-100"
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Student Name *</label>
              <input
                className="input"
                value={form.name}
                onChange={e => set('name', e.target.value)}
                placeholder="Full name"
              />
            </div>
            <div>
              <label className="label">Student Phone</label>
              <input
                className="input"
                value={form.phone}
                onChange={e => set('phone', e.target.value)}
                placeholder="01XXXXXXXXX"
              />
            </div>
            <div>
              <label className="label">Curriculum</label>
              <select
                className="input"
                value={form.curriculum}
                onChange={e => set('curriculum', e.target.value)}
              >
                {CURRICULUMS.map(curriculum => (
                  <option
                    key={curriculum}
                    value={curriculum}
                  >
                    {curriculum}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Grade / Level</label>
              <select
                className="input"
                value={form.grade}
                onChange={e => set('grade', e.target.value)}
              >
                {GRADES.map(grade => (
                  <option
                    key={grade}
                    value={grade}
                  >
                    {grade}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">School</label>
              <input
                className="input"
                value={form.school}
                onChange={e => set('school', e.target.value)}
                placeholder="School / College"
              />
            </div>
            <div>
              <label className="label">Monthly Fee (BDT)</label>
              <input
                className="input"
                type="number"
                value={form.fee}
                onChange={e => set('fee', e.target.value)}
                placeholder="5000"
              />
            </div>
            <div>
              <label className="label">
                Parent / Guardian Name
              </label>
              <input
                className="input"
                value={form.parentName}
                onChange={e => set('parentName', e.target.value)}
                placeholder="Parent Name"
              />
            </div>
            <div>
              <label className="label">Parent Phone</label>
              <input
                className="input"
                value={form.parentPhone}
                onChange={e => set('parentPhone', e.target.value)}
                placeholder="01XXXXXXXXX"
              />
            </div>
          </div>
          <div>
            <label className="label">Subjects *</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 border border-gray-200 rounded-lg p-4">
              {SUBJECTS.map(subject => (
                <label
                  key={subject}
                  className="flex items-center gap-2 text-sm"
                >
                  <input
                    type="checkbox"
                    checked={form.subjects.includes(subject)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        set('subjects', [
                          ...form.subjects,
                          subject
                        ])
                      } else {
                        set(
                          'subjects',
                          form.subjects.filter(
                            s => s !== subject
                          )
                        )
                      }
                    }}
                  />
                  {subject}
                </label>
              ))}
            </div>
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea
              className="input resize-none"
              rows={3}
              value={form.notes}
              onChange={e => set('notes', e.target.value)}
              placeholder="Any additional notes..."
            />
          </div>
        </div>
        <div className="flex justify-end gap-2 px-5 pb-5">
          <button
            className="btn-secondary"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="btn-primary"
            onClick={handleSave}
            disabled={saving}
          >
            {saving
              ? 'Saving...'
              : initial
              ? 'Save Changes'
              : 'Add Student'}
          </button>
        </div>
      </div>
    </div>
  )
}