import { z } from 'zod'

// Appointment status enum
export const appointmentStatusEnum = z.enum([
  'scheduled',
  'confirmed',
  'in_progress',
  'completed',
  'cancelled',
  'no_show',
])

export type AppointmentStatus = z.infer<typeof appointmentStatusEnum>

// Appointment type enum
export const appointmentTypeEnum = z.enum([
  'checkup',
  'cleaning',
  'filling',
  'extraction',
  'root_canal',
  'crown',
  'whitening',
  'orthodontics',
  'emergency',
  'consultation',
  'follow_up',
  'other',
])

export type AppointmentType = z.infer<typeof appointmentTypeEnum>

/** Plain object schema (no .refine) — required so Zod 4 can use .partial() on updates */
const appointmentObjectSchema = z.object({
  patient_id: z.string().uuid('Invalid patient ID'),
  dentist_id: z.string().uuid('Invalid dentist ID'),
  appointment_date: z.string(),
  start_time: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:MM)'),
  end_time: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:MM)'),
  appointment_type: appointmentTypeEnum,
  status: appointmentStatusEnum.default('scheduled'),
  reason: z.string().min(3, 'Reason must be at least 3 characters').max(500, 'Reason too long'),
  notes: z.string().max(1000, 'Notes too long').optional(),
  send_reminder: z.boolean().default(true),
})

export const createAppointmentSchema = appointmentObjectSchema
  .refine(
    (data) => {
      const appointmentDate = new Date(data.appointment_date)
      const now = new Date()
      return appointmentDate > now
    },
    { message: 'Appointment date must be in the future', path: ['appointment_date'] }
  )
  .refine(
    (data) => {
      const start = data.start_time.split(':').map(Number)
      const end = data.end_time.split(':').map(Number)
      const startMinutes = start[0] * 60 + start[1]
      const endMinutes = end[0] * 60 + end[1]
      return endMinutes > startMinutes
    },
    { message: 'End time must be after start time', path: ['end_time'] }
  )

export const updateAppointmentSchema = appointmentObjectSchema
  .partial()
  .refine(
    (data) => {
      if (data.status === 'completed' && !data.notes) return false
      return true
    },
    {
      message: 'Completion notes are required when marking appointment as completed',
      path: ['notes'],
    }
  )
  .refine(
    (data) => {
      if (!data.appointment_date) return true
      const appointmentDate = new Date(data.appointment_date)
      const now = new Date()
      return appointmentDate > now
    },
    { message: 'Appointment date must be in the future', path: ['appointment_date'] }
  )
  .refine(
    (data) => {
      if (!data.start_time || !data.end_time) return true
      const start = data.start_time.split(':').map(Number)
      const end = data.end_time.split(':').map(Number)
      const startMinutes = start[0] * 60 + start[1]
      const endMinutes = end[0] * 60 + end[1]
      return endMinutes > startMinutes
    },
    { message: 'End time must be after start time', path: ['end_time'] }
  )

// Query filters schema
export const appointmentQuerySchema = z.object({
  patient_id: z.string().uuid().optional(),
  dentist_id: z.string().uuid().optional(),
  status: appointmentStatusEnum.optional(),
  date_from: z.string().optional(),
  date_to: z.string().optional(),
  appointment_type: appointmentTypeEnum.optional(),
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
  sort_by: z.enum(['appointment_date', 'created_at', 'status']).default('appointment_date'),
  sort_order: z.enum(['asc', 'desc']).default('asc'),
})

// Available slots query schema
export const availableSlotsSchema = z.object({
  dentist_id: z.string().uuid(),
  date: z.string().refine((date) => {
    const appointmentDate = new Date(date)
    const now = new Date()
    now.setHours(0, 0, 0, 0)
    return appointmentDate >= now
  }, 'Date cannot be in the past'),
  duration_minutes: z.number().int().positive().default(30),
})

// Reschedule appointment schema
export const rescheduleAppointmentSchema = z
  .object({
    appointment_date: z.string(),
    start_time: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
    end_time: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
    reason: z.string().min(3).max(500).optional(),
  })
  .refine(
    (data) => {
      const start = data.start_time.split(':').map(Number)
      const end = data.end_time.split(':').map(Number)
      const startMinutes = start[0] * 60 + start[1]
      const endMinutes = end[0] * 60 + end[1]
      return endMinutes > startMinutes
    },
    { message: 'End time must be after start time', path: ['end_time'] }
  )

// Calendar view schema
export const calendarViewSchema = z.object({
  dentist_id: z.string().uuid().optional(),
  start_date: z.string(),
  end_date: z.string(),
  view_type: z.enum(['day', 'week', 'month']).default('week'),
})

// Types for TypeScript
export type CreateAppointmentInput = z.infer<typeof createAppointmentSchema>
export type UpdateAppointmentInput = z.infer<typeof updateAppointmentSchema>
export type AppointmentQueryParams = z.infer<typeof appointmentQuerySchema>
export type AvailableSlotsParams = z.infer<typeof availableSlotsSchema>
export type RescheduleAppointmentInput = z.infer<typeof rescheduleAppointmentSchema>
export type CalendarViewParams = z.infer<typeof calendarViewSchema>
