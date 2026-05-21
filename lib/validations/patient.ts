import { z } from 'zod';

// Base patient schema for creation
export const createPatientSchema = z.object({
  first_name: z.string().min(1, 'First name is required').max(100),
  last_name: z.string().min(1, 'Last name is required').max(100),
  email: z.string().email('Invalid email address').optional().nullable(),
  phone: z.string().min(10, 'Phone number must be at least 10 digits').max(20),
  date_of_birth: z.string().refine((date) => {
    const dob = new Date(date);
    const today = new Date();
    return dob < today;
  }, 'Date of birth must be in the past'),
  gender: z.enum(['male', 'female', 'other']),
  address: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  state: z.string().optional().nullable(),
  zip_code: z.string().optional().nullable(),
  emergency_contact_name: z.string().optional().nullable(),
  emergency_contact_phone: z.string().optional().nullable(),
  insurance_provider: z.string().optional().nullable(),
  insurance_policy_number: z.string().optional().nullable(),
  blood_type: z.enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']).optional().nullable(),
  allergies: z.array(z.string()).optional().default([]),
  medical_conditions: z.array(z.string()).optional().default([]),
  current_medications: z.array(z.string()).optional().default([]),
  notes: z.string().optional().nullable(),
});

// Update patient schema (allows partial updates)
export const updatePatientSchema = createPatientSchema.partial();

// Medical history entry schema
export const medicalHistorySchema = z.object({
  patient_id: z.string().uuid(),
  condition: z.string().min(1, 'Condition is required'),
  diagnosed_date: z.string().optional().nullable(),
  treatment: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  is_active: z.boolean().default(true),
});

// Search and filter schema
export const patientFilterSchema = z.object({
  search: z.string().optional(),
  gender: z.enum(['male', 'female', 'other']).optional(),
  blood_type: z.enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']).optional(),
  status: z.enum(['active', 'inactive']).optional(),
  has_insurance: z.boolean().optional(),
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(10),
  sort_by: z.enum(['first_name', 'last_name', 'created_at', 'date_of_birth']).default('created_at'),
  sort_order: z.enum(['asc', 'desc']).default('desc'),
});

// Document upload schema
export const documentUploadSchema = z.object({
  patient_id: z.string().uuid(),
  document_type: z.enum(['xray', 'report', 'prescription', 'consent_form', 'other']),
  file_name: z.string().min(1, 'File name is required'),
  file_url: z.string().url('Invalid file URL'),
  file_size: z.number().positive(),
  notes: z.string().optional().nullable(),
});

// Type exports
export type CreatePatientInput = z.infer<typeof createPatientSchema>;
export type UpdatePatientInput = z.infer<typeof updatePatientSchema>;
/** Alias for patient intake forms */
export type PatientFormData = CreatePatientInput;
export type MedicalHistoryInput = z.infer<typeof medicalHistorySchema>;
export type PatientFilterInput = z.infer<typeof patientFilterSchema>;
export type DocumentUploadInput = z.infer<typeof documentUploadSchema>;
