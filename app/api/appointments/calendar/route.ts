import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'

const calendarQuerySchema = z.object({
  view: z.enum(['day', 'week', 'month']).default('week'),
  date: z.string().optional(),
  dentist_id: z.string().uuid().optional(),
})

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: profile } = await supabase.from('user_profiles').select('role, id').eq('id', user.id).single()

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    const searchParams = request.nextUrl.searchParams
    const queryParams = {
      view: searchParams.get('view') || 'week',
      date: searchParams.get('date') || undefined,
      dentist_id: searchParams.get('dentist_id') || undefined,
    }

    const validatedParams = calendarQuerySchema.parse(queryParams)
    const anchor = validatedParams.date ? new Date(validatedParams.date) : new Date()

    let startDate: Date
    let endDate: Date

    switch (validatedParams.view) {
      case 'day':
        startDate = new Date(anchor)
        startDate.setHours(0, 0, 0, 0)
        endDate = new Date(anchor)
        endDate.setHours(23, 59, 59, 999)
        break

      case 'week': {
        const targetDate = new Date(anchor)
        startDate = new Date(targetDate)
        const day = startDate.getDay()
        const diff = startDate.getDate() - day + (day === 0 ? -6 : 1)
        startDate.setDate(diff)
        startDate.setHours(0, 0, 0, 0)
        endDate = new Date(startDate)
        endDate.setDate(startDate.getDate() + 6)
        endDate.setHours(23, 59, 59, 999)
        break
      }

      case 'month':
        startDate = new Date(anchor.getFullYear(), anchor.getMonth(), 1)
        startDate.setHours(0, 0, 0, 0)
        endDate = new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0)
        endDate.setHours(23, 59, 59, 999)
        break
    }

    let query = supabase
      .from('appointments')
      .select(
        `
        *,
        patient:patients!appointments_patient_id_fkey(
          id,
          first_name,
          last_name,
          email,
          phone
        ),
        dentist:user_profiles!appointments_dentist_id_fkey(
          id,
          full_name,
          email
        )
      `
      )
      .gte('appointment_date', startDate.toISOString().split('T')[0])
      .lte('appointment_date', endDate.toISOString().split('T')[0])
      .order('appointment_date', { ascending: true })
      .order('start_time', { ascending: true })

    if (profile.role === 'dentist') {
      query = query.eq('dentist_id', user.id)
    } else if (profile.role === 'patient') {
      query = query.eq('patient_id', user.id)
    } else if (validatedParams.dentist_id) {
      query = query.eq('dentist_id', validatedParams.dentist_id)
    }

    const { data: appointments, error } = await query

    if (error) {
      console.error('Database error:', error)
      return NextResponse.json({ error: 'Failed to fetch appointments' }, { status: 500 })
    }

    const groupedAppointments: Record<string, unknown[]> = {}

    appointments?.forEach((appointment) => {
      const dateKey = appointment.appointment_date as string
      if (!groupedAppointments[dateKey]) {
        groupedAppointments[dateKey] = []
      }
      groupedAppointments[dateKey].push(appointment)
    })

    const calendarData = []
    const currentDate = new Date(startDate)

    while (currentDate <= endDate) {
      const dateKey = currentDate.toISOString().split('T')[0]
      calendarData.push({
        date: dateKey,
        day: currentDate.getDate(),
        dayOfWeek: currentDate.toLocaleDateString('en-US', { weekday: 'short' }),
        isToday: dateKey === new Date().toISOString().split('T')[0],
        appointments: groupedAppointments[dateKey] || [],
        appointmentCount: (groupedAppointments[dateKey] || []).length,
      })
      currentDate.setDate(currentDate.getDate() + 1)
    }

    const totalAppointments = appointments?.length || 0
    const statusCounts = appointments?.reduce((acc: Record<string, number>, apt) => {
      const st = apt.status as string
      acc[st] = (acc[st] || 0) + 1
      return acc
    }, {})

    return NextResponse.json({
      success: true,
      data: {
        view: validatedParams.view,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        calendar: calendarData,
        statistics: {
          total: totalAppointments,
          byStatus: statusCounts,
        },
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid query parameters', details: error.issues },
        { status: 400 }
      )
    }

    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
