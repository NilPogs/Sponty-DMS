import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const patientId = searchParams.get('patient_id')
    const status = searchParams.get('status')
    const search = searchParams.get('search')

    let query = supabase
      .from('treatments')
      .select(
        `
        *,
        patient:patients(id, first_name, last_name, phone, email),
        dentist:user_profiles!treatments_dentist_id_fkey(id, full_name),
        procedure:procedures(id, name, code)
      `
      )
      .order('created_at', { ascending: false })

    if (patientId) {
      query = query.eq('patient_id', patientId)
    }

    if (status) {
      query = query.eq('status', status)
    }

    if (search) {
      query = query.ilike('notes', `%${search}%`)
    }

    const { data: treatments, error } = await query

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(treatments || [])
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const {
      patient_id,
      dentist_id,
      procedure_id,
      appointment_id,
      treatment_plan_item_id,
      tooth_number,
      tooth_surface,
      treatment_date,
      status,
      cost,
      notes,
    } = body

    if (!patient_id) {
      return NextResponse.json({ error: 'Patient ID is required' }, { status: 400 })
    }

    if (!dentist_id) {
      return NextResponse.json({ error: 'Dentist ID is required' }, { status: 400 })
    }

    if (!procedure_id) {
      return NextResponse.json({ error: 'Procedure ID is required' }, { status: 400 })
    }

    if (!treatment_date) {
      return NextResponse.json({ error: 'Treatment date is required' }, { status: 400 })
    }

    if (cost === undefined || cost === null) {
      return NextResponse.json({ error: 'Cost is required' }, { status: 400 })
    }

    const { data: treatment, error } = await supabase
      .from('treatments')
      .insert({
        patient_id,
        dentist_id,
        procedure_id,
        appointment_id: appointment_id ?? null,
        treatment_plan_item_id: treatment_plan_item_id ?? null,
        tooth_number: tooth_number ?? null,
        tooth_surface: tooth_surface ?? null,
        treatment_date,
        status: status || 'completed',
        cost,
        notes: notes ?? null,
        created_by: user.id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select(
        `
        *,
        patient:patients(id, first_name, last_name, phone, email),
        dentist:user_profiles!treatments_dentist_id_fkey(id, full_name)
      `
      )
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(treatment, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
