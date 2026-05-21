import { SupabaseClient } from '@supabase/supabase-js'

interface AvailabilityResult {
  available: boolean
  reason?: string
  conflicts?: ConflictingAppointment[]
}

interface ConflictingAppointment {
  id: string
  start_time: string
  end_time: string
  patient_name?: string
  status: string
}

export async function checkAvailability(
  supabase: SupabaseClient,
  dentistId: string,
  startTime: Date,
  endTime: Date
): Promise<AvailabilityResult> {
  // Check for overlapping appointments for the same dentist
  const { data: conflicts, error } = await supabase
    .from('appointments')
    .select(`
      id,
      start_time,
      end_time,
      status,
      patients (
        full_name
      )
    `)
    .eq('dentist_id', dentistId)
    .not('status', 'in', '("cancelled","no_show")')
    .or(
      `and(start_time.lt.${endTime.toISOString()},end_time.gt.${startTime.toISOString()})`
    )

  if (error) {
    console.error('Error checking availability:', error)
    // Fail open — if we can't check, allow the booking
    return { available: true }
  }

  if (conflicts && conflicts.length > 0) {
    const conflictList: ConflictingAppointment[] = conflicts.map((c: any) => ({
      id: c.id,
      start_time: c.start_time,
      end_time: c.end_time,
      status: c.status,
      patient_name: c.patients?.full_name || undefined,
    }))

    return {
      available: false,
      reason: 'The dentist already has an appointment during this time slot.',
      conflicts: conflictList,
    }
  }

  return { available: true }
}