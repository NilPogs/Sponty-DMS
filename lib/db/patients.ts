import { createClient } from '@/lib/supabase/server'
import type { CreatePatientInput, UpdatePatientInput, PatientFilterInput } from '@/lib/validations/patient'

export interface Patient {
  id: string
  first_name: string
  last_name: string
  email: string | null
  phone: string
  date_of_birth: string
  gender: 'male' | 'female' | 'other'
  address: string | null
  city: string | null
  state: string | null
  zip_code: string | null
  emergency_contact_name: string | null
  emergency_contact_phone: string | null
  insurance_provider: string | null
  insurance_policy_number: string | null
  blood_type: string | null
  allergies: string[]
  medical_conditions: string[]
  current_medications: string[]
  notes: string | null
  status: 'active' | 'inactive'
  created_at: string
  updated_at: string
}

export interface PaginatedPatients {
  data: Patient[]
  total: number
  page: number
  limit: number
  totalPages: number
}

function splitList(value: string | null | undefined): string[] {
  if (!value || !value.trim()) return []
  return value
    .split(/[,;\n]/)
    .map((s) => s.trim())
    .filter(Boolean)
}

function joinList(value: string[] | undefined): string | null {
  if (!value || value.length === 0) return null
  return value.join(', ')
}

function mapRowToPatient(row: Record<string, unknown>): Patient {
  const isActive = row.is_active !== false
  return {
    id: row.id as string,
    first_name: row.first_name as string,
    last_name: row.last_name as string,
    email: (row.email as string) ?? null,
    phone: row.phone as string,
    date_of_birth: row.date_of_birth as string,
    gender: (row.gender as Patient['gender']) || 'other',
    address: (row.address as string) ?? null,
    city: (row.city as string) ?? null,
    state: (row.state as string) ?? null,
    zip_code: (row.zip_code as string) ?? null,
    emergency_contact_name: (row.emergency_contact_name as string) ?? null,
    emergency_contact_phone: (row.emergency_contact_phone as string) ?? null,
    insurance_provider: (row.insurance_provider as string) ?? null,
    insurance_policy_number: (row.insurance_policy_number as string) ?? null,
    blood_type: ((row.blood_group ?? row.blood_type) as string) ?? null,
    allergies: splitList(row.allergies as string),
    medical_conditions: splitList(row.medical_conditions as string),
    current_medications: splitList(row.current_medications as string),
    notes: (row.notes as string) ?? null,
    status: isActive ? 'active' : 'inactive',
    created_at: row.created_at as string,
    updated_at: row.updated_at as string,
  }
}

function toInsertRow(input: CreatePatientInput): Record<string, unknown> {
  return {
    first_name: input.first_name,
    last_name: input.last_name,
    email: input.email ?? null,
    phone: input.phone,
    date_of_birth: input.date_of_birth,
    gender: input.gender,
    address: input.address ?? null,
    city: input.city ?? null,
    state: input.state ?? null,
    zip_code: input.zip_code ?? null,
    emergency_contact_name: input.emergency_contact_name ?? null,
    emergency_contact_phone: input.emergency_contact_phone ?? null,
    insurance_provider: input.insurance_provider ?? null,
    insurance_policy_number: input.insurance_policy_number ?? null,
    blood_group: input.blood_type ?? null,
    allergies: joinList(input.allergies),
    medical_conditions: joinList(input.medical_conditions),
    current_medications: joinList(input.current_medications),
    notes: input.notes ?? null,
    is_active: true,
  }
}

function toUpdateRow(input: UpdatePatientInput): Record<string, unknown> {
  const row: Record<string, unknown> = { updated_at: new Date().toISOString() }
  if (input.first_name !== undefined) row.first_name = input.first_name
  if (input.last_name !== undefined) row.last_name = input.last_name
  if (input.email !== undefined) row.email = input.email
  if (input.phone !== undefined) row.phone = input.phone
  if (input.date_of_birth !== undefined) row.date_of_birth = input.date_of_birth
  if (input.gender !== undefined) row.gender = input.gender
  if (input.address !== undefined) row.address = input.address
  if (input.city !== undefined) row.city = input.city
  if (input.state !== undefined) row.state = input.state
  if (input.zip_code !== undefined) row.zip_code = input.zip_code
  if (input.emergency_contact_name !== undefined) row.emergency_contact_name = input.emergency_contact_name
  if (input.emergency_contact_phone !== undefined) row.emergency_contact_phone = input.emergency_contact_phone
  if (input.insurance_provider !== undefined) row.insurance_provider = input.insurance_provider
  if (input.insurance_policy_number !== undefined) row.insurance_policy_number = input.insurance_policy_number
  if (input.blood_type !== undefined) row.blood_group = input.blood_type
  if (input.allergies !== undefined) row.allergies = joinList(input.allergies)
  if (input.medical_conditions !== undefined) row.medical_conditions = joinList(input.medical_conditions)
  if (input.current_medications !== undefined) row.current_medications = joinList(input.current_medications)
  if (input.notes !== undefined) row.notes = input.notes
  return row
}

export async function getPatients(filters: PatientFilterInput): Promise<PaginatedPatients> {
  const supabase = await createClient()

  let query = supabase.from('patients').select('*', { count: 'exact' })

  if (filters.search) {
    const searchTerm = `%${filters.search}%`
    query = query.or(
      `first_name.ilike.${searchTerm},last_name.ilike.${searchTerm},email.ilike.${searchTerm},phone.ilike.${searchTerm}`
    )
  }

  if (filters.gender) {
    query = query.eq('gender', filters.gender)
  }

  if (filters.blood_type) {
    query = query.eq('blood_group', filters.blood_type)
  }

  if (filters.status) {
    query = query.eq('is_active', filters.status === 'active')
  }

  if (filters.has_insurance !== undefined) {
    if (filters.has_insurance) {
      query = query.not('insurance_provider', 'is', null)
    } else {
      query = query.is('insurance_provider', null)
    }
  }

  const sortColumn =
    filters.sort_by === 'first_name' || filters.sort_by === 'last_name' || filters.sort_by === 'date_of_birth'
      ? filters.sort_by
      : 'created_at'
  query = query.order(sortColumn, { ascending: filters.sort_order === 'asc' })

  const from = (filters.page - 1) * filters.limit
  const to = from + filters.limit - 1
  query = query.range(from, to)

  const { data, error, count } = await query

  if (error) {
    throw new Error(`Failed to fetch patients: ${error.message}`)
  }

  return {
    data: (data || []).map((r) => mapRowToPatient(r as Record<string, unknown>)),
    total: count || 0,
    page: filters.page,
    limit: filters.limit,
    totalPages: Math.ceil((count || 0) / filters.limit),
  }
}

export async function getPatientById(id: string): Promise<Patient | null> {
  const supabase = await createClient()

  const { data, error } = await supabase.from('patients').select('*').eq('id', id).single()

  if (error) {
    if (error.code === 'PGRST116') {
      return null
    }
    throw new Error(`Failed to fetch patient: ${error.message}`)
  }

  return mapRowToPatient(data as Record<string, unknown>)
}

export async function createPatient(input: CreatePatientInput): Promise<Patient> {
  const supabase = await createClient()

  const { data, error } = await supabase.from('patients').insert(toInsertRow(input)).select().single()

  if (error) {
    throw new Error(`Failed to create patient: ${error.message}`)
  }

  const patient = mapRowToPatient(data as Record<string, unknown>)
  await createAuditLog('patients', patient.id, 'create', null, patient)

  return patient
}

export async function updatePatient(id: string, input: UpdatePatientInput): Promise<Patient> {
  const supabase = await createClient()

  const oldData = await getPatientById(id)
  if (!oldData) {
    throw new Error('Patient not found')
  }

  const { data, error } = await supabase.from('patients').update(toUpdateRow(input)).eq('id', id).select().single()

  if (error) {
    throw new Error(`Failed to update patient: ${error.message}`)
  }

  const patient = mapRowToPatient(data as Record<string, unknown>)
  await createAuditLog('patients', id, 'update', oldData, patient)

  return patient
}

export async function deletePatient(id: string): Promise<void> {
  const supabase = await createClient()

  const oldData = await getPatientById(id)
  if (!oldData) {
    throw new Error('Patient not found')
  }

  const { error } = await supabase
    .from('patients')
    .update({ is_active: false, updated_at: new Date().toISOString() })
    .eq('id', id)

  if (error) {
    throw new Error(`Failed to delete patient: ${error.message}`)
  }

  await createAuditLog('patients', id, 'delete', oldData, { is_active: false })
}

export async function getPatientMedicalHistory(patientId: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('medical_history')
    .select('*')
    .eq('patient_id', patientId)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(`Failed to fetch medical history: ${error.message}`)
  }

  return data || []
}

export async function getPatientAppointments(patientId: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('appointments')
    .select(
      `
      *,
      dentist:user_profiles!appointments_dentist_id_fkey(id, full_name)
    `
    )
    .eq('patient_id', patientId)
    .gte('appointment_date', new Date().toISOString().split('T')[0])
    .order('appointment_date', { ascending: true })
    .limit(5)

  if (error) {
    throw new Error(`Failed to fetch appointments: ${error.message}`)
  }

  return data || []
}

export async function getPatientTreatments(patientId: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('treatment_plans')
    .select(
      `
      *,
      dentist:user_profiles!treatment_plans_dentist_id_fkey(id, full_name)
    `
    )
    .eq('patient_id', patientId)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(`Failed to fetch treatments: ${error.message}`)
  }

  return data || []
}

export async function searchPatients(searchTerm: string, limit: number = 10): Promise<Patient[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('patients')
    .select('*')
    .or(
      `first_name.ilike.%${searchTerm}%,last_name.ilike.%${searchTerm}%,email.ilike.%${searchTerm}%,phone.ilike.%${searchTerm}%`
    )
    .eq('is_active', true)
    .limit(limit)

  if (error) {
    throw new Error(`Failed to search patients: ${error.message}`)
  }

  return (data || []).map((r) => mapRowToPatient(r as Record<string, unknown>))
}

async function createAuditLog(
  table_name: string,
  record_id: string,
  action: 'create' | 'update' | 'delete',
  old_values: unknown,
  new_values: unknown
) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return

  await supabase.from('audit_logs').insert({
    user_id: user.id,
    table_name,
    record_id,
    action,
    old_values: old_values as object | null,
    new_values: new_values as object | null,
  })
}
