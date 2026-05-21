import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getUserProfile } from '@/lib/auth/session'
import { createPatient, getPatients } from '@/lib/db/patients'
import { createPatientSchema, patientFilterSchema } from '@/lib/validations/patient'
import { z } from 'zod'

export async function GET(request: NextRequest) {
  try {
    const profile = await getUserProfile()
    if (!profile) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!['admin', 'dentist', 'receptionist'].includes(profile.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const sp = request.nextUrl.searchParams
    const raw = {
      search: sp.get('search') || undefined,
      gender: sp.get('gender') || undefined,
      blood_type: sp.get('blood_type') || undefined,
      status: sp.get('status') || undefined,
      has_insurance: sp.get('has_insurance') ? sp.get('has_insurance') === 'true' : undefined,
      page: sp.get('page') ? Number(sp.get('page')) : 1,
      limit: sp.get('limit') ? Number(sp.get('limit')) : 10,
      sort_by: sp.get('sort_by') || undefined,
      sort_order: sp.get('sort_order') || undefined,
    }

    const filters = patientFilterSchema.parse(raw)
    const result = await getPatients(filters)

    return NextResponse.json(result, { status: 200 })
  } catch (error) {
    console.error('Patients GET error:', error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid query', details: error.issues }, { status: 400 })
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const profile = await getUserProfile()
    if (!profile) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!['admin', 'receptionist'].includes(profile.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const parsed = createPatientSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const patient = await createPatient(parsed.data)

    const supabase = await createClient()
    await supabase.from('audit_logs').insert({
      user_id: profile.id,
      action: 'create',
      table_name: 'patients',
      record_id: patient.id,
      new_values: patient as unknown as Record<string, unknown>,
      ip_address: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip'),
    })

    return NextResponse.json({ ...patient, id: patient.id }, { status: 201 })
  } catch (error) {
    console.error('Patients POST error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}
