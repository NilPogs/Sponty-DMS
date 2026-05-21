import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getUserProfile } from '@/lib/auth/session'
import { z } from 'zod'

const medicalHistorySchema = z.object({
  condition: z.string().min(1, 'Condition is required'),
  diagnosis_date: z.string().optional().nullable(),
  treatment: z.string().optional().nullable(),
  medications: z.string().optional().nullable(),
  allergies: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  status: z.enum(['active', 'resolved', 'chronic']).default('active'),
})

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

    const supabase = await createClient()

    const { data: patient } = await supabase
      .from('patients')
      .select('id')
      .eq('id', id)
      .eq('is_active', true)
      .single()

    if (!patient) {
      return NextResponse.json({ error: 'Patient not found' }, { status: 404 })
    }

    const { data: medicalHistory, error } = await supabase
      .from('medical_history')
      .select('*')
      .eq('patient_id', id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching medical history:', error)
      return NextResponse.json({ error: 'Failed to fetch medical history' }, { status: 500 })
    }

    return NextResponse.json({ data: medicalHistory || [] }, { status: 200 })
  } catch (error) {
    console.error('Error fetching medical history:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest, context: RouteCtx) {
  try {
    const { id } = await context.params
    const profile = await getUserProfile()

    if (!profile) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const canAdd = ['admin', 'dentist'].includes(profile.role)
    if (!canAdd) {
      return NextResponse.json({ error: 'Forbidden - insufficient permissions' }, { status: 403 })
    }

    const supabase = await createClient()

    const { data: patient } = await supabase
      .from('patients')
      .select('id')
      .eq('id', id)
      .eq('is_active', true)
      .single()

    if (!patient) {
      return NextResponse.json({ error: 'Patient not found' }, { status: 404 })
    }

    const body = await request.json()
    const validationResult = medicalHistorySchema.safeParse(body)

    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      )
    }

    const { data: newRecord, error } = await supabase
      .from('medical_history')
      .insert({
        patient_id: id,
        condition: validationResult.data.condition,
        diagnosis_date: validationResult.data.diagnosis_date || null,
        treatment: validationResult.data.treatment || null,
        medications: validationResult.data.medications || null,
        allergies: validationResult.data.allergies || null,
        notes: validationResult.data.notes || null,
        status: validationResult.data.status,
        recorded_by: profile.id,
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating medical history:', error)
      return NextResponse.json({ error: 'Failed to create medical history record' }, { status: 500 })
    }

    await supabase.from('audit_logs').insert({
      user_id: profile.id,
      action: 'CREATE',
      table_name: 'medical_history',
      record_id: newRecord.id,
      new_values: validationResult.data as unknown as Record<string, unknown>,
      ip_address: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip'),
    })

    return NextResponse.json(
      {
        data: newRecord,
        message: 'Medical history record created successfully',
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Error creating medical history:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
