-- Optional: run in Supabase SQL editor if medical history API is used.
CREATE TABLE IF NOT EXISTS medical_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    condition TEXT NOT NULL,
    diagnosis_date DATE,
    treatment TEXT,
    medications TEXT,
    allergies TEXT,
    notes TEXT,
    status VARCHAR(50) NOT NULL DEFAULT 'active',
    recorded_by UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

CREATE INDEX IF NOT EXISTS idx_medical_history_patient ON medical_history(patient_id);

ALTER TABLE medical_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can view medical history" ON medical_history
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid())
    );

CREATE POLICY "Staff can insert medical history" ON medical_history
    FOR INSERT WITH CHECK (
        EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid())
    );
