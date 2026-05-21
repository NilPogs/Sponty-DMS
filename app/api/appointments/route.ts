import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import {
  createAppointment,
  listAppointments,
  getAppointmentById,
} from '@/lib/db/appointments';
import { createAppointmentSchema } from '@/lib/validations/appointment';
import { checkAvailability } from '@/lib/utils/availability';
import { z } from 'zod';

// GET /api/appointments - List appointments with filters
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user role
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (!profile) {
      return NextResponse.json({ error: 'User profile not found' }, { status: 404 });
    }

    // Parse query parameters
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');

    // Build filters
    const params: any = { page, limit, sort_by: 'appointment_date', sort_order: 'asc' };

    const startDate = searchParams.get('start_date') || searchParams.get('date');
    const endDate = searchParams.get('end_date') || searchParams.get('date');
    const dentistId = searchParams.get('dentist_id');
    const patientId = searchParams.get('patient_id');
    const status = searchParams.get('status');

    if (startDate) params.date_from = startDate;
    if (endDate) params.date_to = endDate;
    if (dentistId) params.dentist_id = dentistId;
    if (patientId) params.patient_id = patientId;
    if (status) params.status = status;

    // Role-based filtering
    if (profile.role === 'dentist') {
      params.dentist_id = user.id;
    } else if (profile.role === 'patient') {
      params.patient_id = user.id;
    }

    const result = await listAppointments(params);

    return NextResponse.json({
      data: result.data,
      pagination: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
      },
    });

  } catch (error) {
    console.error('Appointments GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/appointments - Create new appointment
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user role
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (!profile) {
      return NextResponse.json({ error: 'User profile not found' }, { status: 404 });
    }

    // Only admin, receptionist, and dentist can create appointments
    if (!['admin', 'receptionist', 'dentist'].includes(profile.role)) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    // Parse and validate request body
    const body = await request.json();
    const validatedData = createAppointmentSchema.parse(body);

    // Verify patient exists
    const { data: patient, error: patientError } = await supabase
      .from('patients')
      .select('id')
      .eq('id', validatedData.patient_id)
      .single();

    if (patientError || !patient) {
      return NextResponse.json({ error: 'Patient not found' }, { status: 404 });
    }

    // Verify dentist exists and is active
    const { data: dentist, error: dentistError } = await supabase
      .from('user_profiles')
      .select('id, role, full_name')
      .eq('id', validatedData.dentist_id)
      .eq('role', 'dentist')
      .single();

    if (dentistError || !dentist) {
      return NextResponse.json({ error: 'Dentist not found or inactive' }, { status: 404 });
    }

    // Check availability for the requested time slot
    const startDateTime = new Date(`${validatedData.appointment_date}T${validatedData.start_time}`);
    const endDateTime = new Date(`${validatedData.appointment_date}T${validatedData.end_time}`);

    const availabilityCheck = await checkAvailability(
      supabase,
      validatedData.dentist_id,
      startDateTime,
      endDateTime
    );

    if (!availabilityCheck.available) {
      return NextResponse.json(
        {
          error: 'Time slot not available',
          reason: availabilityCheck.reason,
          conflicts: availabilityCheck.conflicts,
        },
        { status: 409 }
      );
    }

    // Create appointment
    const appointment = await createAppointment({
      ...validatedData,
      created_by: user.id,
    } as any);

    // Log the creation in audit log
    await supabase.from('audit_logs').insert({
      user_id: user.id,
      action: 'create',
      table_name: 'appointments',
      record_id: appointment.id,
      changes: { new_data: appointment },
    });

    // Fetch the complete appointment with relations
    const fullAppointment = await getAppointmentById(appointment.id);

    return NextResponse.json(
      { data: fullAppointment, message: 'Appointment created successfully' },
      { status: 201 }
    );

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Appointments POST error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}