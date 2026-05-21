'use client'

import { useState } from 'react'
import type { PatientFormData } from '@/lib/validations/patient'
import { Loader2 } from 'lucide-react'

const BLOOD = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const

type PatientFormProps = {
  onSubmit: (data: PatientFormData) => Promise<void>
  onCancel: () => void
}

const emptyForm: PatientFormData = {
  first_name: '',
  last_name: '',
  email: null,
  phone: '',
  date_of_birth: '',
  gender: 'other',
  address: null,
  city: null,
  state: null,
  zip_code: null,
  emergency_contact_name: null,
  emergency_contact_phone: null,
  insurance_provider: null,
  insurance_policy_number: null,
  blood_type: null,
  allergies: [],
  medical_conditions: [],
  current_medications: [],
  notes: null,
}

export default function PatientForm({ onSubmit, onCancel }: PatientFormProps) {
  const [form, setForm] = useState<PatientFormData>(emptyForm)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [allergyInput, setAllergyInput] = useState('')
  const [conditionInput, setConditionInput] = useState('')
  const [medInput, setMedInput] = useState('')

  const update = <K extends keyof PatientFormData>(key: K, value: PatientFormData[K]) => {
    setForm((f) => ({ ...f, [key]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await onSubmit(form)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  const addChip = (field: 'allergies' | 'medical_conditions' | 'current_medications', raw: string, clear: (s: string) => void) => {
    const v = raw.trim()
    if (!v) return
    setForm((f) => ({ ...f, [field]: [...(f[field] || []), v] }))
    clear('')
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
          {error}
        </div>
      )}

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Basic information</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">First name *</label>
            <input
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
              value={form.first_name}
              onChange={(e) => update('first_name', e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Last name *</label>
            <input
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
              value={form.last_name}
              onChange={(e) => update('last_name', e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Email</label>
            <input
              type="email"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
              value={form.email ?? ''}
              onChange={(e) => update('email', e.target.value || null)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Phone *</label>
            <input
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
              value={form.phone}
              onChange={(e) => update('phone', e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Date of birth *</label>
            <input
              required
              type="date"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
              value={form.date_of_birth}
              onChange={(e) => update('date_of_birth', e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Gender *</label>
            <select
              className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
              value={form.gender}
              onChange={(e) => update('gender', e.target.value as PatientFormData['gender'])}
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Blood type</label>
            <select
              className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
              value={form.blood_type ?? ''}
              onChange={(e) =>
                update('blood_type', (e.target.value || null) as PatientFormData['blood_type'])
              }
            >
              <option value="">Not specified</option>
              {BLOOD.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Address</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Street</label>
            <input
              className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
              value={form.address ?? ''}
              onChange={(e) => update('address', e.target.value || null)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">City</label>
            <input
              className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
              value={form.city ?? ''}
              onChange={(e) => update('city', e.target.value || null)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">State</label>
            <input
              className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
              value={form.state ?? ''}
              onChange={(e) => update('state', e.target.value || null)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">ZIP</label>
            <input
              className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
              value={form.zip_code ?? ''}
              onChange={(e) => update('zip_code', e.target.value || null)}
            />
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Emergency & insurance</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Emergency contact name</label>
            <input
              className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
              value={form.emergency_contact_name ?? ''}
              onChange={(e) => update('emergency_contact_name', e.target.value || null)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Emergency contact phone</label>
            <input
              className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
              value={form.emergency_contact_phone ?? ''}
              onChange={(e) => update('emergency_contact_phone', e.target.value || null)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Insurance provider</label>
            <input
              className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
              value={form.insurance_provider ?? ''}
              onChange={(e) => update('insurance_provider', e.target.value || null)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Policy number</label>
            <input
              className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
              value={form.insurance_policy_number ?? ''}
              onChange={(e) => update('insurance_policy_number', e.target.value || null)}
            />
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Clinical notes</h2>
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Allergies</label>
            <div className="flex gap-2">
              <input
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
                value={allergyInput}
                onChange={(e) => setAllergyInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addChip('allergies', allergyInput, setAllergyInput)
                  }
                }}
                placeholder="Type and press Enter"
              />
              <button
                type="button"
                className="rounded-lg bg-slate-100 px-3 py-2 text-sm dark:bg-slate-800"
                onClick={() => addChip('allergies', allergyInput, setAllergyInput)}
              >
                Add
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {form.allergies?.map((a) => (
                <span key={a} className="rounded-full bg-amber-100 px-3 py-1 text-xs text-amber-900 dark:bg-amber-900/40 dark:text-amber-100">
                  {a}
                </span>
              ))}
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Medical conditions</label>
            <div className="flex gap-2">
              <input
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
                value={conditionInput}
                onChange={(e) => setConditionInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addChip('medical_conditions', conditionInput, setConditionInput)
                  }
                }}
              />
              <button
                type="button"
                className="rounded-lg bg-slate-100 px-3 py-2 text-sm dark:bg-slate-800"
                onClick={() => addChip('medical_conditions', conditionInput, setConditionInput)}
              >
                Add
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {form.medical_conditions?.map((a) => (
                <span key={a} className="rounded-full bg-blue-100 px-3 py-1 text-xs text-blue-900 dark:bg-blue-900/40 dark:text-blue-100">
                  {a}
                </span>
              ))}
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Current medications</label>
            <div className="flex gap-2">
              <input
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
                value={medInput}
                onChange={(e) => setMedInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addChip('current_medications', medInput, setMedInput)
                  }
                }}
              />
              <button
                type="button"
                className="rounded-lg bg-slate-100 px-3 py-2 text-sm dark:bg-slate-800"
                onClick={() => addChip('current_medications', medInput, setMedInput)}
              >
                Add
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {form.current_medications?.map((a) => (
                <span key={a} className="rounded-full bg-violet-100 px-3 py-1 text-xs text-violet-900 dark:bg-violet-900/40 dark:text-violet-100">
                  {a}
                </span>
              ))}
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Notes</label>
            <textarea
              className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
              rows={3}
              value={form.notes ?? ''}
              onChange={(e) => update('notes', e.target.value || null)}
            />
          </div>
        </div>
      </section>

      <div className="flex justify-end gap-3 border-t border-slate-200 pt-6 dark:border-slate-700">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          Save patient
        </button>
      </div>
    </form>
  )
}
