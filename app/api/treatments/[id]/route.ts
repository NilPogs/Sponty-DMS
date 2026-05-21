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

    const { data: treatment, error } = await supabase
      .from('treatments')
      .select(
        `
        *,
        patient:patients(id, first_name, last_name, phone, email, date_of_birth),
        dentist:user_profiles!treatments_dentist_id_fkey(id, full_name, email),
        procedure:procedures(id, code, name, description)
      `
      )
      .eq('id', id)
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    if (!treatment) {
      return NextResponse.json({ error: 'Treatment not found' }, { status: 404 })
    }

    return NextResponse.json(treatment)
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

    const { data: existingTreatment } = await supabase.from('treatments').select('id').eq('id', id).single()

    if (!existingTreatment) {
      return NextResponse.json({ error: 'Treatment not found' }, { status: 404 })
    }

    const updateData: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    }

    if (patient_id !== undefined) updateData.patient_id = patient_id
    if (dentist_id !== undefined) updateData.dentist_id = dentist_id
    if (procedure_id !== undefined) updateData.procedure_id = procedure_id
    if (appointment_id !== undefined) updateData.appointment_id = appointment_id
    if (treatment_plan_item_id !== undefined) updateData.treatment_plan_item_id = treatment_plan_item_id
    if (tooth_number !== undefined) updateData.tooth_number = tooth_number
    if (tooth_surface !== undefined) updateData.tooth_surface = tooth_surface
    if (treatment_date !== undefined) updateData.treatment_date = treatment_date
    if (status !== undefined) updateData.status = status
    if (cost !== undefined) updateData.cost = cost
    if (notes !== undefined) updateData.notes = notes

    const { data: treatment, error } = await supabase
      .from('treatments')
      .update(updateData)
      .eq('id', id)
      .select(
        `
        *,
        patient:patients(id, first_name, last_name, phone, email),
        dentist:user_profiles!treatments_dentist_id_fkey(id, full_name, email),
        procedure:procedures(id, code, name, description)
      `
      )
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(treatment)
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

    const { data: existingTreatment } = await supabase.from('treatments').select('id').eq('id', id).single()

    if (!existingTreatment) {
      return NextResponse.json({ error: 'Treatment not found' }, { status: 404 })
    }

    const { error } = await supabase.from('treatments').delete().eq('id', id)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ message: 'Treatment deleted successfully' })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
