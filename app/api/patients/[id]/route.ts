import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getUserProfile } from '@/lib/auth/session'
import { getPatientById, updatePatient, deletePatient } from '@/lib/db/patients'
import { updatePatientSchema } from '@/lib/validations/patient'

type RouteCtx = { params: Promise<{ id: string }> }

export async function GET(request: NextRequest, context: RouteCtx) {
  try {
    const { id } = await context.params
    const profile = await getUserProfile()

    if (!profile) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const canView = ['admin', 'dentist', 'receptionist'].includes(profile.role)
    if (!canView) {
      return NextResponse.json({ error: 'Forbidden - insufficient permissions' }, { status: 403 })
    }

    const patient = await getPatientById(id)

    if (!patient) {
      return NextResponse.json({ error: 'Patient not found' }, { status: 404 })
    }

    return NextResponse.json({ data: patient }, { status: 200 })
  } catch (error) {
    console.error('Error fetching patient:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, context: RouteCtx) {
  try {
    const { id } = await context.params
    const profile = await getUserProfile()

    if (!profile) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const canUpdate = ['admin', 'receptionist'].includes(profile.role)
    if (!canUpdate) {
      return NextResponse.json({ error: 'Forbidden - insufficient permissions' }, { status: 403 })
    }

    const body = await request.json()
    const validationResult = updatePatientSchema.safeParse(body)

    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      )
    }

    const existingPatient = await getPatientById(id)
    if (!existingPatient) {
      return NextResponse.json({ error: 'Patient not found' }, { status: 404 })
    }

    const updatedPatient = await updatePatient(id, validationResult.data)

    const supabase = await createClient()
    await supabase.from('audit_logs').insert({
      user_id: profile.id,
      action: 'UPDATE',
      table_name: 'patients',
      record_id: id,
      new_values: validationResult.data as unknown as Record<string, unknown>,
      ip_address: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip'),
    })

    return NextResponse.json(
      {
        data: updatedPatient,
        message: 'Patient updated successfully',
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error updating patient:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, context: RouteCtx) {
  try {
    const { id } = await context.params
    const profile = await getUserProfile()

    if (!profile) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (profile.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden - only admins can delete patients' }, { status: 403 })
    }

    const existingPatient = await getPatientById(id)
    if (!existingPatient) {
      return NextResponse.json({ error: 'Patient not found' }, { status: 404 })
    }

    await deletePatient(id)

    const supabase = await createClient()
    await supabase.from('audit_logs').insert({
      user_id: profile.id,
      action: 'DELETE',
      table_name: 'patients',
      record_id: id,
      new_values: { deleted: true },
      ip_address: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip'),
    })

    return NextResponse.json({ message: 'Patient deleted successfully' }, { status: 200 })
  } catch (error) {
    console.error('Error deleting patient:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
