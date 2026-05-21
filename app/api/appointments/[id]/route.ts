import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

type RouteCtx = { params: Promise<{ id: string }> }

export async function GET(request: Request, context: RouteCtx) {
  try {
    const { id } = await context.params
    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: appointment, error } = await supabase
      .from('appointments')
      .select(
        `
        *,
        patient:patients(id, first_name, last_name, phone, email),
        dentist:user_profiles!appointments_dentist_id_fkey(id, full_name)
      `
      )
      .eq('id', id)
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    if (!appointment) {
      return NextResponse.json({ error: 'Appointment not found' }, { status: 404 })
    }

    return NextResponse.json(appointment)
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(request: Request, context: RouteCtx) {
  try {
    const { id } = await context.params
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
      appointment_date,
      start_time,
      end_time,
      appointment_type,
      status,
      chief_complaint,
      notes,
    } = body

    if (patient_id !== undefined && !patient_id) {
      return NextResponse.json({ error: 'Patient ID is required' }, { status: 400 })
    }

    if (dentist_id !== undefined && !dentist_id) {
      return NextResponse.json({ error: 'Dentist ID is required' }, { status: 400 })
    }

    const { data: existingAppointment } = await supabase
      .from('appointments')
      .select('id')
      .eq('id', id)
      .single()

    if (!existingAppointment) {
      return NextResponse.json({ error: 'Appointment not found' }, { status: 404 })
    }

    const updateData: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    }

    if (patient_id !== undefined) updateData.patient_id = patient_id
    if (dentist_id !== undefined) updateData.dentist_id = dentist_id
    if (appointment_date !== undefined) updateData.appointment_date = appointment_date
    if (start_time !== undefined) updateData.start_time = start_time
    if (end_time !== undefined) updateData.end_time = end_time
    if (appointment_type !== undefined) updateData.appointment_type = appointment_type
    if (status !== undefined) updateData.status = status
    if (chief_complaint !== undefined) updateData.chief_complaint = chief_complaint
    if (notes !== undefined) updateData.notes = notes

    const { data: appointment, error } = await supabase
      .from('appointments')
      .update(updateData)
      .eq('id', id)
      .select(
        `
        *,
        patient:patients(id, first_name, last_name, phone, email),
        dentist:user_profiles!appointments_dentist_id_fkey(id, full_name)
      `
      )
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(appointment)
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(request: Request, context: RouteCtx) {
  try {
    const { id } = await context.params
    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: existingAppointment } = await supabase
      .from('appointments')
      .select('id')
      .eq('id', id)
      .single()

    if (!existingAppointment) {
      return NextResponse.json({ error: 'Appointment not found' }, { status: 404 })
    }

    const { error } = await supabase.from('appointments').delete().eq('id', id)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ message: 'Appointment deleted successfully' })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
