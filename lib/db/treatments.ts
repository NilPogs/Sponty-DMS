import type { SupabaseClient } from '@supabase/supabase-js'

export type DbClient = SupabaseClient

export interface TreatmentCategory {
  id: string
  name: string
  description: string | null
  icon: string | null
  color: string | null
  is_active: boolean
  created_at: string
  updated_at: string
  procedure_count?: number
}

export interface ProcedureInput {
  category_id: string
  code: string
  name: string
  description?: string
  default_cost: number
  default_duration_minutes: number
  requires_anesthesia?: boolean
  is_active?: boolean
}

export interface TreatmentPlanInput {
  patient_id: string
  dentist_id: string
  diagnosis: string
  treatment_goals?: string
  estimated_total_cost: number
  estimated_duration_weeks?: number
  priority?: string
  status?: string
  notes?: string
  items?: Array<{
    procedure_id: string
    tooth_number?: string
    quantity?: number
    unit_cost: number
    discount_amount?: number
    notes?: string
  }>
}

function mapPlanStatus(
  s: string | undefined
): 'planned' | 'in_progress' | 'completed' | 'cancelled' {
  const v = (s || 'draft').toLowerCase()
  if (v === 'in_progress') return 'in_progress'
  if (v === 'completed') return 'completed'
  if (v === 'cancelled') return 'cancelled'
  return 'planned'
}

export async function getTreatmentCategories(
  supabase: DbClient,
  includeInactive: boolean
): Promise<TreatmentCategory[]> {
  let q = supabase.from('treatment_categories').select('*').order('name', { ascending: true })
  if (!includeInactive) {
    q = q.eq('is_active', true)
  }
  const { data, error } = await q
  if (error) throw error
  const rows = (data || []) as TreatmentCategory[]
  return Promise.all(
    rows.map(async (c) => {
      const { count } = await supabase
        .from('procedures')
        .select('id', { count: 'exact', head: true })
        .eq('category_id', c.id)
      return {
        ...c,
        color: c.color || '#3B82F6',
        procedure_count: count ?? 0,
      }
    })
  )
}

export async function createTreatmentCategory(
  supabase: DbClient,
  input: {
    name: string
    description?: string
    color?: string
    icon?: string
    is_active?: boolean
  }
): Promise<TreatmentCategory> {
  const { data, error } = await supabase
    .from('treatment_categories')
    .insert({
      name: input.name,
      description: input.description ?? null,
      color: input.color ?? null,
      icon: input.icon ?? null,
      is_active: input.is_active ?? true,
    })
    .select()
    .single()
  if (error) throw error
  return data as TreatmentCategory
}

export async function updateTreatmentCategory(
  supabase: DbClient,
  id: string,
  input: Partial<{
    name: string
    description: string
    color: string
    icon: string
    is_active: boolean
  }>
): Promise<TreatmentCategory> {
  const { data, error } = await supabase
    .from('treatment_categories')
    .update({ ...input, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data as TreatmentCategory
}

export async function deleteTreatmentCategory(supabase: DbClient, id: string): Promise<void> {
  const { error } = await supabase.from('treatment_categories').delete().eq('id', id)
  if (error) throw error
}

export async function getProcedures(
  supabase: DbClient,
  categoryId: string | undefined,
  includeInactive: boolean
) {
    let q = supabase.from('procedures').select('*').order('name', { ascending: true })
  if (categoryId) q = q.eq('category_id', categoryId)
  if (!includeInactive) q = q.eq('is_active', true)
  const { data, error } = await q
  if (error) throw error
  return data || []
}

export async function createProcedure(supabase: DbClient, input: ProcedureInput) {
  const { data, error } = await supabase
    .from('procedures')
    .insert({
      category_id: input.category_id,
      code: input.code,
      name: input.name,
      description: input.description ?? null,
      default_price: input.default_cost,
      default_duration_minutes: input.default_duration_minutes,
      requires_lab_work: input.requires_anesthesia ?? false,
      is_active: input.is_active ?? true,
    })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateProcedure(
  supabase: DbClient,
  id: string,
  input: Partial<ProcedureInput>
) {
  const row: Record<string, unknown> = { updated_at: new Date().toISOString() }
  if (input.category_id !== undefined) row.category_id = input.category_id
  if (input.code !== undefined) row.code = input.code
  if (input.name !== undefined) row.name = input.name
  if (input.description !== undefined) row.description = input.description
  if (input.default_cost !== undefined) row.default_price = input.default_cost
  if (input.default_duration_minutes !== undefined)
    row.default_duration_minutes = input.default_duration_minutes
  if (input.requires_anesthesia !== undefined) row.requires_lab_work = input.requires_anesthesia
  if (input.is_active !== undefined) row.is_active = input.is_active

  const { data, error } = await supabase.from('procedures').update(row).eq('id', id).select().single()
  if (error) throw error
  return data
}

export async function deleteProcedure(supabase: DbClient, id: string): Promise<void> {
  const { error } = await supabase.from('procedures').delete().eq('id', id)
  if (error) throw error
}

export async function getTreatmentPlans(
  supabase: DbClient,
  patientId?: string,
  dentistId?: string,
  status?: string
) {
  let q = supabase
    .from('treatment_plans')
    .select(
      `
      *,
      patient:patients(id, first_name, last_name),
      dentist:user_profiles(id, full_name)
    `
    )
    .order('created_at', { ascending: false })
  if (patientId) q = q.eq('patient_id', patientId)
  if (dentistId) q = q.eq('dentist_id', dentistId)
  if (status) q = q.eq('status', mapPlanStatus(status))
  const { data, error } = await q
  if (error) throw error
  return data || []
}

export async function getTreatmentPlanById(supabase: DbClient, id: string) {
  const { data, error } = await supabase
    .from('treatment_plans')
    .select(
      `
      *,
      patient:patients(id, first_name, last_name),
      dentist:user_profiles(id, full_name),
      items:treatment_plan_items(*, procedure:procedures(id, code, name))
    `
    )
    .eq('id', id)
    .single()
  if (error) {
    if (error.code === 'PGRST116') return null
    throw error
  }
  return data
}

export async function createTreatmentPlan(supabase: DbClient, input: TreatmentPlanInput) {
  const title =
    input.diagnosis.length > 255 ? `${input.diagnosis.slice(0, 252)}...` : input.diagnosis
  const description = [input.treatment_goals, input.notes].filter(Boolean).join('\n\n') || null

  const { data: plan, error: planError } = await supabase
    .from('treatment_plans')
    .insert({
      patient_id: input.patient_id,
      dentist_id: input.dentist_id,
      title,
      description,
      diagnosis: input.diagnosis,
      total_estimated_cost: input.estimated_total_cost,
      status: mapPlanStatus(input.status),
      notes: input.notes ?? null,
    })
    .select()
    .single()

  if (planError) throw planError

  const items = input.items || []
  if (items.length > 0) {
    const rows = items.map((item, index) => ({
      treatment_plan_id: plan.id,
      procedure_id: item.procedure_id,
      tooth_number: item.tooth_number ?? null,
      sequence_order: index + 1,
      estimated_cost: item.unit_cost * (item.quantity ?? 1) - (item.discount_amount ?? 0),
      notes: item.notes ?? null,
      status: 'planned' as const,
    }))
    const { error: itemsError } = await supabase.from('treatment_plan_items').insert(rows)
    if (itemsError) throw itemsError
  }

  return getTreatmentPlanById(supabase, plan.id)
}

export async function updateTreatmentPlan(
  supabase: DbClient,
  id: string,
  input: Partial<TreatmentPlanInput>
) {
  const row: Record<string, unknown> = { updated_at: new Date().toISOString() }
  if (input.diagnosis !== undefined) {
    row.diagnosis = input.diagnosis
    row.title =
      input.diagnosis.length > 255 ? `${input.diagnosis.slice(0, 252)}...` : input.diagnosis
  }
  if (input.treatment_goals !== undefined) row.description = input.treatment_goals
  if (input.estimated_total_cost !== undefined)
    row.total_estimated_cost = input.estimated_total_cost
  if (input.status !== undefined) row.status = mapPlanStatus(input.status)
  if (input.notes !== undefined) row.notes = input.notes

  const { error } = await supabase.from('treatment_plans').update(row).eq('id', id)
  if (error) throw error
  return getTreatmentPlanById(supabase, id)
}

export async function deleteTreatmentPlan(supabase: DbClient, id: string): Promise<void> {
  const { error } = await supabase.from('treatment_plans').delete().eq('id', id)
  if (error) throw error
}

export interface TreatmentStatsFilters {
  startDate?: string
  endDate?: string
  dentistId?: string
  categoryId?: string
}

export async function getTreatmentStats(filters: TreatmentStatsFilters) {
  const { createClient } = await import('@/lib/supabase/server')
  const supabase = await createClient()

  let q = supabase.from('treatments').select('id, cost, treatment_date, dentist_id, procedure_id')

  if (filters.startDate) q = q.gte('treatment_date', filters.startDate)
  if (filters.endDate) q = q.lte('treatment_date', filters.endDate)
  if (filters.dentistId) q = q.eq('dentist_id', filters.dentistId)

  const { data: treatments, error } = await q
  if (error) throw error

  const rows = treatments || []
  const procIds = [...new Set(rows.map((t: { procedure_id: string }) => t.procedure_id).filter(Boolean))]
  let procById: Record<string, { id: string; name: string; category_id: string | null }> = {}
  if (procIds.length > 0) {
    const { data: procs, error: pe } = await supabase
      .from('procedures')
      .select('id, name, category_id')
      .in('id', procIds)
    if (pe) throw pe
    for (const p of procs || []) {
      procById[p.id] = p
    }
  }

  let catById: Record<string, { id: string; name: string }> = {}
  const catIds = [...new Set(Object.values(procById).map((p) => p.category_id).filter(Boolean) as string[])]
  if (catIds.length > 0) {
    const { data: cats, error: ce } = await supabase
      .from('treatment_categories')
      .select('id, name')
      .in('id', catIds)
    if (ce) throw ce
    for (const c of cats || []) {
      catById[c.id] = c
    }
  }

  let filtered = rows
  if (filters.categoryId) {
    filtered = rows.filter((t: { procedure_id: string }) => {
      const p = procById[t.procedure_id]
      return p?.category_id === filters.categoryId
    })
  }

  const totalCount = filtered.length
  const totalRevenue = filtered.reduce(
    (sum: number, t: { cost?: string | number }) => sum + Number(t.cost || 0),
    0
  )

  const byCategory: Record<string, { name: string; count: number; revenue: number }> = {}
  for (const t of filtered) {
    const tid = (t as { procedure_id: string }).procedure_id
    const proc = procById[tid]
    const catId = proc?.category_id || 'uncategorized'
    const name = (catId !== 'uncategorized' && catById[catId]?.name) || 'Uncategorized'
    if (!byCategory[catId]) byCategory[catId] = { name, count: 0, revenue: 0 }
    byCategory[catId].count += 1
    byCategory[catId].revenue += Number((t as { cost?: string | number }).cost || 0)
  }

  return {
    totalTreatments: totalCount,
    totalRevenue,
    averageTreatmentValue: totalCount ? totalRevenue / totalCount : 0,
    byCategory: Object.values(byCategory),
  }
}
