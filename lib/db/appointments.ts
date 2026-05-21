import { createClient } from '@/lib/supabase/server';
import type { 
  CreateAppointmentInput, 
  UpdateAppointmentInput,
  AppointmentQueryParams,
  AppointmentStatus
} from '@/lib/validations/appointment';

export interface Appointment {
  id: string;
  patient_id: string;
  dentist_id: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  appointment_type: string;
  status: AppointmentStatus;
  reason: string;
  notes: string | null;
  send_reminder: boolean;
  reminder_sent: boolean;
  created_at: string;
  updated_at: string;
  // Joined data
  patient?: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
  };
  dentist?: {
    id: string;
    email: string;
    full_name: string;
    role: string;
  };
}

export interface AppointmentListResponse {
  data: Appointment[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Create a new appointment
export async function createAppointment(data: CreateAppointmentInput): Promise<Appointment> {
  const supabase = await createClient();

  // Check for conflicts
  const conflict = await checkAppointmentConflict(
    data.dentist_id,
    data.appointment_date,
    data.start_time,
    data.end_time
  );

  if (conflict) {
    throw new Error('Appointment time slot is already booked');
  }

  const { data: appointment, error } = await supabase
    .from('appointments')
    .insert([data])
    .select(`
      *,
      patient:patients!appointments_patient_id_fkey (
        id, first_name, last_name, email, phone
      ),
      dentist:user_profiles!appointments_dentist_id_fkey (
        id, email, full_name, role
      )
    `)
    .single();

  if (error) throw error;
  return appointment;
}

// Get appointment by ID
export async function getAppointmentById(id: string): Promise<Appointment | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('appointments')
    .select(`
      *,
      patient:patients!appointments_patient_id_fkey (
        id, first_name, last_name, email, phone, date_of_birth
      ),
      dentist:user_profiles!appointments_dentist_id_fkey (
        id, email, full_name, role
      )
    `)
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }

  return data;
}

// List appointments with filters
export async function listAppointments(
  params: AppointmentQueryParams
): Promise<AppointmentListResponse> {
  const supabase = await createClient();
  const { page, limit, sort_by, sort_order, ...filters } = params;
  
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  let query = supabase
    .from('appointments')
    .select(`
      *,
      patient:patients!appointments_patient_id_fkey (
        id, first_name, last_name, email, phone
      ),
      dentist:user_profiles!appointments_dentist_id_fkey (
        id, email, full_name, role
      )
    `, { count: 'exact' });

  // Apply filters
  if (filters.patient_id) {
    query = query.eq('patient_id', filters.patient_id);
  }
  if (filters.dentist_id) {
    query = query.eq('dentist_id', filters.dentist_id);
  }
  if (filters.status) {
    query = query.eq('status', filters.status);
  }
  if (filters.appointment_type) {
    query = query.eq('appointment_type', filters.appointment_type);
  }
  if (filters.date_from) {
    query = query.gte('appointment_date', filters.date_from);
  }
  if (filters.date_to) {
    query = query.lte('appointment_date', filters.date_to);
  }

  // Apply sorting
  query = query.order(sort_by, { ascending: sort_order === 'asc' });

  // Apply pagination
  query = query.range(from, to);

  const { data, error, count } = await query;

  if (error) throw error;

  return {
    data: data || [],
    total: count || 0,
    page,
    limit,
    totalPages: Math.ceil((count || 0) / limit),
  };
}

// Update appointment
export async function updateAppointment(
  id: string,
  data: UpdateAppointmentInput
): Promise<Appointment> {
  const supabase = await createClient();

  // If updating time, check for conflicts
  if (data.appointment_date || data.start_time || data.end_time) {
    const existing = await getAppointmentById(id);
    if (!existing) throw new Error('Appointment not found');

    const conflict = await checkAppointmentConflict(
      data.dentist_id || existing.dentist_id,
      data.appointment_date || existing.appointment_date,
      data.start_time || existing.start_time,
      data.end_time || existing.end_time,
      id
    );

    if (conflict) {
      throw new Error('Updated appointment time slot conflicts with existing appointment');
    }
  }

  const { data: appointment, error } = await supabase
    .from('appointments')
    .update(data)
    .eq('id', id)
    .select(`
      *,
      patient:patients!appointments_patient_id_fkey (
        id, first_name, last_name, email, phone
      ),
      dentist:user_profiles!appointments_dentist_id_fkey (
        id, email, full_name, role
      )
    `)
    .single();

  if (error) throw error;
  return appointment;
}

// Delete appointment
export async function deleteAppointment(id: string): Promise<void> {
  const supabase = await createClient();

  const { error } = await supabase
    .from('appointments')
    .delete()
    .eq('id', id);

  if (error) throw error;
}

// Check for appointment conflicts
export async function checkAppointmentConflict(
  dentistId: string,
  date: string,
  startTime: string,
  endTime: string,
  excludeAppointmentId?: string
): Promise<boolean> {
  const supabase = await createClient();

  let query = supabase
    .from('appointments')
    .select('id')
    .eq('dentist_id', dentistId)
    .eq('appointment_date', date)
    .in('status', ['scheduled', 'confirmed', 'in_progress'])
    .or(`and(start_time.lte.${startTime},end_time.gt.${startTime}),and(start_time.lt.${endTime},end_time.gte.${endTime}),and(start_time.gte.${startTime},end_time.lte.${endTime})`);

  if (excludeAppointmentId) {
    query = query.neq('id', excludeAppointmentId);
  }

  const { data, error } = await query;

  if (error) throw error;
  return (data?.length || 0) > 0;
}

// Get appointments for calendar view
export async function getCalendarAppointments(
  startDate: string,
  endDate: string,
  dentistId?: string
): Promise<Appointment[]> {
  const supabase = await createClient();

  let query = supabase
    .from('appointments')
    .select(`
      *,
      patient:patients!appointments_patient_id_fkey (
        id, first_name, last_name, email, phone
      ),
      dentist:user_profiles!appointments_dentist_id_fkey (
        id, email, full_name, role
      )
    `)
    .gte('appointment_date', startDate)
    .lte('appointment_date', endDate)
    .in('status', ['scheduled', 'confirmed', 'in_progress'])
    .order('appointment_date', { ascending: true })
    .order('start_time', { ascending: true });

  if (dentistId) {
    query = query.eq('dentist_id', dentistId);
  }

  const { data, error } = await query;

  if (error) throw error;
  return data || [];
}

// Get upcoming appointments for a patient
export async function getPatientUpcomingAppointments(
  patientId: string,
  limit: number = 5
): Promise<Appointment[]> {
  const supabase = await createClient();
  const today = new Date().toISOString().split('T')[0];

  const { data, error } = await supabase
    .from('appointments')
    .select(`
      *,
      dentist:user_profiles!appointments_dentist_id_fkey (
        id, email, full_name, role
      )
    `)
    .eq('patient_id', patientId)
    .gte('appointment_date', today)
    .in('status', ['scheduled', 'confirmed'])
    .order('appointment_date', { ascending: true })
    .order('start_time', { ascending: true })
    .limit(limit);

  if (error) throw error;
  return data || [];
}

// Get appointment statistics
export async function getAppointmentStats(dateFrom?: string, dateTo?: string) {
  const supabase = await createClient();

  let query = supabase
    .from('appointments')
    .select('status, appointment_type');

  if (dateFrom) {
    query = query.gte('appointment_date', dateFrom);
  }
  if (dateTo) {
    query = query.lte('appointment_date', dateTo);
  }

  const { data, error } = await query;

  if (error) throw error;

  const stats = {
    total: data?.length || 0,
    by_status: {} as Record<string, number>,
    by_type: {} as Record<string, number>,
  };

  data?.forEach((appointment) => {
    stats.by_status[appointment.status] = (stats.by_status[appointment.status] || 0) + 1;
    stats.by_type[appointment.appointment_type] = (stats.by_type[appointment.appointment_type] || 0) + 1;
  });

  return stats;
}

// Mark reminder as sent
export async function markReminderSent(id: string): Promise<void> {
  const supabase = await createClient();

  const { error } = await supabase
    .from('appointments')
    .update({ reminder_sent: true })
    .eq('id', id);

  if (error) throw error;
}

// Get appointments needing reminders
export async function getAppointmentsNeedingReminders(hoursAhead: number = 24): Promise<Appointment[]> {
  const supabase = await createClient();
  const now = new Date();
  const reminderTime = new Date(now.getTime() + hoursAhead * 60 * 60 * 1000);
  
  const { data, error } = await supabase
    .from('appointments')
    .select(`
      *,
      patient:patients!appointments_patient_id_fkey (
        id, first_name, last_name, email, phone
      ),
      dentist:user_profiles!appointments_dentist_id_fkey (
        id, email, full_name, role
      )
    `)
    .eq('send_reminder', true)
    .eq('reminder_sent', false)
    .in('status', ['scheduled', 'confirmed'])
    .lte('appointment_date', reminderTime.toISOString().split('T')[0]);

  if (error) throw error;
  return data || [];
}
