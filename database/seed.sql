-- Seed Data for Dental Management System
-- This file contains sample data for testing and development

-- ============================================================================
-- IMPORTANT: Run schema.sql BEFORE running this seed file
-- ============================================================================

-- Insert sample user profiles (these users must first authenticate via Google OAuth)
-- After authentication, their profiles will be created automatically
-- Update these with actual user_ids from auth.users after first login

-- ============================================================================
-- SEED DATA - USER PROFILES
-- ============================================================================
-- Note: Replace these UUIDs with actual auth.users UUIDs after Google OAuth login

-- Sample Admin User
INSERT INTO public.user_profiles (id, email, full_name, role, phone, created_at)
VALUES 
  ('00000000-0000-0000-0000-000000000001'::uuid, 'admin@dentalclinic.com', 'Dr. Sarah Admin', 'admin', '+1-555-0101', NOW())
ON CONFLICT (id) DO NOTHING;

-- Sample Dentist Users
INSERT INTO public.user_profiles (id, email, full_name, role, phone, specialization, created_at)
VALUES 
  ('00000000-0000-0000-0000-000000000002'::uuid, 'dentist1@dentalclinic.com', 'Dr. James Wilson', 'dentist', '+1-555-0102', 'General Dentistry', NOW()),
  ('00000000-0000-0000-0000-000000000003'::uuid, 'dentist2@dentalclinic.com', 'Dr. Emily Chen', 'dentist', '+1-555-0103', 'Orthodontics', NOW()),
  ('00000000-0000-0000-0000-000000000004'::uuid, 'dentist3@dentalclinic.com', 'Dr. Michael Brown', 'dentist', '+1-555-0104', 'Periodontics', NOW())
ON CONFLICT (id) DO NOTHING;

-- Sample Receptionist Users
INSERT INTO public.user_profiles (id, email, full_name, role, phone, created_at)
VALUES 
  ('00000000-0000-0000-0000-000000000005'::uuid, 'receptionist1@dentalclinic.com', 'Lisa Martinez', 'receptionist', '+1-555-0105', NOW()),
  ('00000000-0000-0000-0000-000000000006'::uuid, 'receptionist2@dentalclinic.com', 'John Davis', 'receptionist', '+1-555-0106', NOW())
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- SEED DATA - PATIENTS
-- ============================================================================

INSERT INTO public.patients (id, first_name, last_name, email, phone, date_of_birth, gender, address, city, state, zip_code, emergency_contact_name, emergency_contact_phone, insurance_provider, insurance_policy_number, blood_group, allergies, medical_conditions, created_by)
VALUES 
  (gen_random_uuid(), 'John', 'Smith', 'john.smith@email.com', '+1-555-1001', '1985-03-15', 'male', '123 Main St', 'New York', 'NY', '10001', 'Jane Smith', '+1-555-1002', 'Blue Cross', 'BC12345', 'A+', 'Penicillin', 'Hypertension', '00000000-0000-0000-0000-000000000005'),
  (gen_random_uuid(), 'Emma', 'Johnson', 'emma.j@email.com', '+1-555-1003', '1990-07-22', 'female', '456 Oak Ave', 'New York', 'NY', '10002', 'Michael Johnson', '+1-555-1004', 'Aetna', 'AE67890', 'O+', 'None', 'Diabetes Type 2', '00000000-0000-0000-0000-000000000005'),
  (gen_random_uuid(), 'Robert', 'Williams', 'rwilliams@email.com', '+1-555-1005', '1978-11-30', 'male', '789 Pine Rd', 'Brooklyn', 'NY', '11201', 'Sarah Williams', '+1-555-1006', 'Cigna', 'CG24680', 'B+', 'Latex', 'Asthma', '00000000-0000-0000-0000-000000000006'),
  (gen_random_uuid(), 'Sophia', 'Brown', 'sophia.b@email.com', '1995-05-18', 'female', '321 Elm St', 'Queens', 'NY', '11354', 'David Brown', '+1-555-1008', 'United Healthcare', 'UH13579', 'AB+', 'None', 'None', '00000000-0000-0000-0000-000000000005'),
  (gen_random_uuid(), 'Michael', 'Davis', 'mdavis@email.com', '+1-555-1009', '1982-09-25', 'male', '654 Maple Dr', 'Manhattan', 'NY', '10003', 'Lisa Davis', '+1-555-1010', 'Blue Cross', 'BC98765', 'O-', 'Sulfa drugs', 'None', '00000000-0000-0000-0000-000000000006'),
  (gen_random_uuid(), 'Olivia', 'Garcia', 'olivia.garcia@email.com', '+1-555-1011', '2000-02-14', 'female', '987 Cedar Ln', 'Bronx', 'NY', '10451', 'Carlos Garcia', '+1-555-1012', 'Aetna', 'AE45678', 'A-', 'Aspirin', 'Epilepsy', '00000000-0000-0000-0000-000000000005'),
  (gen_random_uuid(), 'William', 'Martinez', 'wmartinez@email.com', '+1-555-1013', '1988-12-08', 'male', '147 Birch Ave', 'Staten Island', 'NY', '10301', 'Maria Martinez', '+1-555-1014', 'Cigna', 'CG87654', 'B-', 'None', 'High Cholesterol', '00000000-0000-0000-0000-000000000006'),
  (gen_random_uuid(), 'Ava', 'Rodriguez', 'ava.r@email.com', '+1-555-1015', '1993-06-20', 'female', '258 Spruce St', 'New York', 'NY', '10004', 'Juan Rodriguez', '+1-555-1016', 'United Healthcare', 'UH24681', 'AB-', 'Iodine', 'Thyroid disorder', '00000000-0000-0000-0000-000000000005');

-- ============================================================================
-- SEED DATA - APPOINTMENTS
-- ============================================================================

-- Get patient IDs for appointments (using subqueries)
WITH patient_ids AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY created_at) as rn
  FROM patients
  LIMIT 8
)
INSERT INTO public.appointments (patient_id, dentist_id, appointment_date, appointment_time, duration_minutes, appointment_type, status, reason, notes, created_by)
SELECT 
  p.id,
  '00000000-0000-0000-0000-000000000002'::uuid,
  CURRENT_DATE + ((p.rn - 1) || ' days')::interval,
  '09:00:00'::time + ((p.rn - 1) * 60 || ' minutes')::interval,
  30,
  CASE 
    WHEN p.rn % 4 = 1 THEN 'checkup'
    WHEN p.rn % 4 = 2 THEN 'cleaning'
    WHEN p.rn % 4 = 3 THEN 'filling'
    ELSE 'root_canal'
  END,
  CASE 
    WHEN p.rn <= 2 THEN 'confirmed'
    WHEN p.rn <= 4 THEN 'pending'
    ELSE 'scheduled'
  END,
  CASE 
    WHEN p.rn % 4 = 1 THEN 'Regular 6-month checkup'
    WHEN p.rn % 4 = 2 THEN 'Professional teeth cleaning'
    WHEN p.rn % 4 = 3 THEN 'Cavity filling required'
    ELSE 'Root canal treatment consultation'
  END,
  'Patient referred by family doctor',
  '00000000-0000-0000-0000-000000000005'::uuid
FROM patient_ids p;

-- Add some past appointments
WITH patient_ids AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY created_at) as rn
  FROM patients
  LIMIT 5
)
INSERT INTO public.appointments (patient_id, dentist_id, appointment_date, appointment_time, duration_minutes, appointment_type, status, reason, notes, created_by)
SELECT 
  p.id,
  '00000000-0000-0000-0000-000000000003'::uuid,
  CURRENT_DATE - ((p.rn * 30) || ' days')::interval,
  '14:00:00'::time,
  45,
  'checkup',
  'completed',
  'Follow-up examination',
  'Treatment completed successfully',
  '00000000-0000-0000-0000-000000000005'::uuid
FROM patient_ids p;

-- ============================================================================
-- SEED DATA - TREATMENTS
-- ============================================================================

-- Create treatment plans for some patients
WITH patient_ids AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY created_at) as rn
  FROM patients
  LIMIT 4
)
INSERT INTO public.treatments (patient_id, dentist_id, treatment_name, treatment_type, description, tooth_number, status, start_date, estimated_cost, actual_cost, notes, created_by)
SELECT 
  p.id,
  '00000000-0000-0000-0000-000000000002'::uuid,
  CASE 
    WHEN p.rn = 1 THEN 'Dental Filling'
    WHEN p.rn = 2 THEN 'Root Canal Treatment'
    WHEN p.rn = 3 THEN 'Teeth Whitening'
    ELSE 'Crown Placement'
  END,
  CASE 
    WHEN p.rn = 1 THEN 'filling'
    WHEN p.rn = 2 THEN 'root_canal'
    WHEN p.rn = 3 THEN 'whitening'
    ELSE 'crown'
  END,
  CASE 
    WHEN p.rn = 1 THEN 'Composite filling for cavity on molar'
    WHEN p.rn = 2 THEN 'Root canal therapy due to deep decay'
    WHEN p.rn = 3 THEN 'Professional teeth whitening treatment'
    ELSE 'Porcelain crown for damaged tooth'
  END,
  CASE 
    WHEN p.rn = 1 THEN '14'
    WHEN p.rn = 2 THEN '18'
    WHEN p.rn = 3 THEN NULL
    ELSE '26'
  END,
  CASE 
    WHEN p.rn <= 2 THEN 'completed'
    ELSE 'in_progress'
  END,
  CURRENT_DATE - ((p.rn * 15) || ' days')::interval,
  CASE 
    WHEN p.rn = 1 THEN 250.00
    WHEN p.rn = 2 THEN 1200.00
    WHEN p.rn = 3 THEN 500.00
    ELSE 1500.00
  END,
  CASE 
    WHEN p.rn <= 2 THEN (CASE 
      WHEN p.rn = 1 THEN 250.00
      ELSE 1200.00
    END)
    ELSE NULL
  END,
  'Treatment progressing as planned',
  '00000000-0000-0000-0000-000000000002'::uuid
FROM patient_ids p;

-- ============================================================================
-- SEED DATA - PRESCRIPTIONS
-- ============================================================================

-- Add prescriptions for completed treatments
WITH treatment_ids AS (
  SELECT id, patient_id, ROW_NUMBER() OVER (ORDER BY created_at) as rn
  FROM treatments
  WHERE status = 'completed'
  LIMIT 2
)
INSERT INTO public.prescriptions (treatment_id, patient_id, dentist_id, medication_name, dosage, frequency, duration_days, instructions, notes, prescribed_date, created_by)
SELECT 
  t.id,
  t.patient_id,
  '00000000-0000-0000-0000-000000000002'::uuid,
  CASE 
    WHEN t.rn = 1 THEN 'Ibuprofen'
    ELSE 'Amoxicillin'
  END,
  CASE 
    WHEN t.rn = 1 THEN '400mg'
    ELSE '500mg'
  END,
  CASE 
    WHEN t.rn = 1 THEN 'Every 6 hours'
    ELSE 'Every 8 hours'
  END,
  CASE 
    WHEN t.rn = 1 THEN 5
    ELSE 7
  END,
  CASE 
    WHEN t.rn = 1 THEN 'Take with food. For pain relief.'
    ELSE 'Complete full course. Take with food to avoid stomach upset.'
  END,
  'Monitor for any allergic reactions',
  CURRENT_DATE - 10,
  '00000000-0000-0000-0000-000000000002'::uuid
FROM treatment_ids t;

-- ============================================================================
-- SEED DATA - INVOICES & PAYMENTS
-- ============================================================================

-- Create invoices for completed treatments
WITH treatment_data AS (
  SELECT 
    t.id as treatment_id,
    t.patient_id,
    t.actual_cost,
    ROW_NUMBER() OVER (ORDER BY t.created_at) as rn
  FROM treatments t
  WHERE t.status = 'completed' AND t.actual_cost IS NOT NULL
)
INSERT INTO public.invoices (patient_id, treatment_id, invoice_number, invoice_date, due_date, subtotal, tax_amount, discount_amount, total_amount, amount_paid, balance_due, status, notes, created_by)
SELECT 
  td.patient_id,
  td.treatment_id,
  'INV-2024-' || LPAD(td.rn::text, 4, '0'),
  CURRENT_DATE - ((td.rn * 5) || ' days')::interval,
  CURRENT_DATE + ((30 - td.rn * 5) || ' days')::interval,
  td.actual_cost,
  ROUND(td.actual_cost * 0.08, 2),
  CASE WHEN td.rn = 1 THEN 25.00 ELSE 0.00 END,
  ROUND(td.actual_cost * 1.08 - CASE WHEN td.rn = 1 THEN 25.00 ELSE 0.00 END, 2),
  CASE WHEN td.rn = 1 THEN ROUND(td.actual_cost * 1.08 - 25.00, 2) ELSE 0.00 END,
  CASE WHEN td.rn = 1 THEN 0.00 ELSE ROUND(td.actual_cost * 1.08, 2) END,
  CASE WHEN td.rn = 1 THEN 'paid' ELSE 'pending' END,
  CASE WHEN td.rn = 1 THEN 'Payment received in full' ELSE 'Awaiting payment' END,
  '00000000-0000-0000-0000-000000000005'::uuid
FROM treatment_data td;

-- Add payments for paid invoices
WITH invoice_data AS (
  SELECT id, total_amount, patient_id, invoice_number
  FROM invoices
  WHERE status = 'paid'
)
INSERT INTO public.payments (invoice_id, patient_id, amount, payment_method, transaction_id, payment_date, notes, created_by)
SELECT 
  id.id,
  id.patient_id,
  id.total_amount,
  'credit_card',
  'TXN-' || SUBSTRING(MD5(RANDOM()::text) FROM 1 FOR 12),
  CURRENT_DATE - 3,
  'Payment processed successfully for ' || id.invoice_number,
  '00000000-0000-0000-0000-000000000005'::uuid
FROM invoice_data id;

-- ============================================================================
-- SEED DATA - INVENTORY ITEMS
-- ============================================================================

INSERT INTO public.inventory_items (item_name, category, quantity, unit, reorder_level, unit_price, supplier_name, supplier_contact, supplier_email, expiry_date, notes, created_by)
VALUES 
  ('Dental Gloves (Latex)', 'consumables', 500, 'boxes', 100, 15.99, 'MedSupply Co', '+1-555-2001', 'sales@medsupply.com', CURRENT_DATE + INTERVAL '2 years', 'Size: Medium', '00000000-0000-0000-0000-000000000001'),
  ('Disposable Masks', 'consumables', 1000, 'boxes', 200, 8.50, 'MedSupply Co', '+1-555-2001', 'sales@medsupply.com', CURRENT_DATE + INTERVAL '3 years', 'Type: Surgical', '00000000-0000-0000-0000-000000000001'),
  ('Anesthetic (Lidocaine 2%)', 'medication', 50, 'vials', 20, 12.75, 'PharmaDental', '+1-555-2002', 'orders@pharmadental.com', CURRENT_DATE + INTERVAL '18 months', 'Requires refrigeration', '00000000-0000-0000-0000-000000000001'),
  ('Dental Composite Resin', 'materials', 30, 'units', 10, 45.00, 'DentalMaterials Inc', '+1-555-2003', 'info@dentalmaterials.com', CURRENT_DATE + INTERVAL '2 years', 'Shade: A2', '00000000-0000-0000-0000-000000000001'),
  ('Dental Burs (Assorted)', 'equipment', 200, 'packs', 50, 25.00, 'ToolsDental', '+1-555-2004', 'sales@toolsdental.com', NULL, 'Carbide and diamond', '00000000-0000-0000-0000-000000000001'),
  ('Dental Mirrors', 'equipment', 100, 'units', 30, 3.50, 'ToolsDental', '+1-555-2004', 'sales@toolsdental.com', NULL, 'Stainless steel', '00000000-0000-0000-0000-000000000001'),
  ('Dental Scalers', 'equipment', 50, 'units', 15, 18.00, 'ToolsDental', '+1-555-2004', 'sales@toolsdental.com', NULL, 'Ultrasonic compatible', '00000000-0000-0000-0000-000000000001'),
  ('X-Ray Film', 'consumables', 80, 'boxes', 20, 35.00, 'RadioDental', '+1-555-2005', 'contact@radiodental.com', CURRENT_DATE + INTERVAL '1 year', 'Size: Standard intraoral', '00000000-0000-0000-0000-000000000001'),
  ('Cotton Rolls', 'consumables', 300, 'packs', 75, 4.25, 'MedSupply Co', '+1-555-2001', 'sales@medsupply.com', CURRENT_DATE + INTERVAL '5 years', 'Non-sterile', '00000000-0000-0000-0000-000000000001'),
  ('Temporary Filling Material', 'materials', 25, 'units', 10, 22.50, 'DentalMaterials Inc', '+1-555-2003', 'info@dentalmaterials.com', CURRENT_DATE + INTERVAL '18 months', 'Easy to place and remove', '00000000-0000-0000-0000-000000000001');

-- ============================================================================
-- SEED DATA - NOTIFICATIONS
-- ============================================================================

-- Create appointment reminder notifications
WITH upcoming_appointments AS (
  SELECT 
    a.id,
    a.patient_id,
    a.appointment_date,
    a.appointment_time,
    p.first_name || ' ' || p.last_name as patient_name
  FROM appointments a
  JOIN patients p ON a.patient_id = p.id
  WHERE a.appointment_date >= CURRENT_DATE 
    AND a.status IN ('scheduled', 'confirmed')
  LIMIT 5
)
INSERT INTO public.notifications (user_id, type, title, message, link, read, created_at)
SELECT 
  '00000000-0000-0000-0000-000000000005'::uuid,
  'appointment_reminder',
  'Upcoming Appointment',
  'Appointment for ' || ua.patient_name || ' on ' || 
    TO_CHAR(ua.appointment_date, 'Mon DD, YYYY') || ' at ' || 
    TO_CHAR(ua.appointment_time, 'HH:MI AM'),
  '/dashboard/appointments/' || ua.id::text,
  false,
  NOW()
FROM upcoming_appointments ua;

-- Low inventory alert
INSERT INTO public.notifications (user_id, type, title, message, link, read, created_at)
SELECT 
  '00000000-0000-0000-0000-000000000001'::uuid,
  'inventory_low',
  'Low Inventory Alert',
  item_name || ' stock is running low. Current quantity: ' || quantity || ' ' || unit,
  '/dashboard/inventory',
  false,
  NOW()
FROM inventory_items
WHERE quantity <= reorder_level
LIMIT 3;

-- ============================================================================
-- SEED DATA - AUDIT LOGS
-- ============================================================================

INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, changes, ip_address)
VALUES 
  ('00000000-0000-0000-0000-000000000005', 'create', 'patient', (SELECT id FROM patients LIMIT 1), '{"first_name": "John", "last_name": "Smith"}', '192.168.1.100'),
  ('00000000-0000-0000-0000-000000000005', 'create', 'appointment', (SELECT id FROM appointments LIMIT 1), '{"appointment_date": "2024-01-15"}', '192.168.1.100'),
  ('00000000-0000-0000-0000-000000000002', 'create', 'treatment', (SELECT id FROM treatments LIMIT 1), '{"treatment_name": "Dental Filling"}', '192.168.1.101'),
  ('00000000-0000-0000-0000-000000000002', 'update', 'treatment', (SELECT id FROM treatments WHERE status = 'completed' LIMIT 1), '{"status": "completed"}', '192.168.1.101'),
  ('00000000-0000-0000-0000-000000000001', 'create', 'inventory_item', (SELECT id FROM inventory_items LIMIT 1), '{"item_name": "Dental Gloves"}', '192.168.1.102');

-- ============================================================================
-- VERIFICATION QUERIES
-- ============================================================================

-- Count records in each table
SELECT 'user_profiles' as table_name, COUNT(*) as record_count FROM user_profiles
UNION ALL
SELECT 'patients', COUNT(*) FROM patients
UNION ALL
SELECT 'appointments', COUNT(*) FROM appointments
UNION ALL
SELECT 'treatments', COUNT(*) FROM treatments
UNION ALL
SELECT 'prescriptions', COUNT(*) FROM prescriptions
UNION ALL
SELECT 'invoices', COUNT(*) FROM invoices
UNION ALL
SELECT 'payments', COUNT(*) FROM payments
UNION ALL
SELECT 'inventory_items', COUNT(*) FROM inventory_items
UNION ALL
SELECT 'notifications', COUNT(*) FROM notifications
UNION ALL
SELECT 'audit_logs', COUNT(*) FROM audit_logs;

-- ============================================================================
-- NOTES FOR DEVELOPERS
-- ============================================================================
-- 
-- 1. First-time Setup:
--    - Run schema.sql to create all tables and policies
--    - Authenticate users via Google OAuth in the application
--    - Note down the actual auth.users UUIDs from Supabase dashboard
--    - Update the sample UUIDs in this file with actual ones
--    - Run this seed.sql file
--
-- 2. User Profile Creation:
--    - User profiles are auto-created via database trigger after OAuth
--    - Default role is 'receptionist'
--    - Admin must manually update roles in Supabase dashboard or via SQL
--
-- 3. Testing Workflow:
--    - Login with Google OAuth (creates auth.users entry)
--    - Profile auto-created in user_profiles
--    - Use app features to create real data
--    - This seed data provides initial context
--
-- 4. Production Use:
--    - DO NOT use this seed data in production
--    - It contains sample/test data only
--    - Create real data through the application interface
--
-- ============================================================================
