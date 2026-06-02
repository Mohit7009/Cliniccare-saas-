-- Database Schema - Aegis OS Medical SaaS (ClinicCare)
-- PostgreSQL + Supabase Compatibility Script

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create Roles Enum
CREATE TYPE user_role AS ENUM ('super_admin', 'clinic_admin', 'doctor', 'receptionist', 'staff');

-- 1. CLINICS TABLE
CREATE TABLE clinics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    address TEXT,
    phone VARCHAR(20),
    gstin VARCHAR(15),
    logo_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. USER PROFILES TABLE (Linked to auth.users)
CREATE TABLE profiles (
    id UUID PRIMARY KEY, -- Maps to auth.users.id
    clinic_id UUID REFERENCES clinics(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    role user_role DEFAULT 'staff'::user_role,
    phone VARCHAR(20),
    specialty VARCHAR(100),
    registration_no VARCHAR(50),
    signature_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. PATIENTS TABLE
CREATE TABLE patients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    clinic_id UUID NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
    patient_id VARCHAR(50) NOT NULL, -- Format PT-XXXX
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    age VARCHAR(20) NOT NULL,
    gender VARCHAR(20) NOT NULL,
    blood_group VARCHAR(10) DEFAULT 'None',
    allergies TEXT DEFAULT 'None',
    referred_by VARCHAR(255) DEFAULT 'None',
    address TEXT,
    emergency_contact VARCHAR(255) DEFAULT 'None',
    condition VARCHAR(255) DEFAULT 'None',
    vitals JSONB DEFAULT '{"bp": "120/80 mmHg", "spo2": "98%", "temp": "98.6 °F", "pulse": "72 bpm"}'::jsonb,
    history TEXT DEFAULT 'No history recorded.',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. APPOINTMENTS TABLE
CREATE TABLE appointments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    clinic_id UUID NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    doctor_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    appointment_date DATE NOT NULL,
    time_slot VARCHAR(50) NOT NULL,
    status VARCHAR(50) DEFAULT 'Scheduled', -- Scheduled, Completed, Cancelled, Waitlist
    type VARCHAR(50) DEFAULT 'OPD Visit', -- OPD Visit, Follow-up, Diagnostic
    token_no VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. PRESCRIPTIONS TABLE
CREATE TABLE prescriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    clinic_id UUID NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    doctor_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    symptoms TEXT[] DEFAULT '{}',
    diagnoses TEXT[] DEFAULT '{}',
    advice TEXT,
    medicines JSONB DEFAULT '[]'::jsonb,
    follow_up_days INT DEFAULT 0,
    follow_up_date VARCHAR(50),
    follow_up_type VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. BILLS TABLE
CREATE TABLE bills (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    clinic_id UUID NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
    invoice_no VARCHAR(50) NOT NULL,
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    consultation_fee NUMERIC DEFAULT 0.0,
    medicine_charge NUMERIC DEFAULT 0.0,
    lab_charge NUMERIC DEFAULT 0.0,
    procedure_charge NUMERIC DEFAULT 0.0,
    discount NUMERIC DEFAULT 0.0,
    gst_enabled BOOLEAN DEFAULT true,
    grand_total NUMERIC DEFAULT 0.0,
    paid_amount NUMERIC DEFAULT 0.0,
    balance_due NUMERIC DEFAULT 0.0,
    status VARCHAR(50) DEFAULT 'Paid', -- Paid, Partial, Overdue, Refunded
    payment_mode VARCHAR(50) DEFAULT 'UPI', -- UPI, Cash, Card, Mixed
    notes TEXT,
    whatsapp_status VARCHAR(50) DEFAULT 'pending', -- pending, sent, delivered
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. DIAGNOSTIC REPORTS TABLE
CREATE TABLE reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    clinic_id UUID NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    category VARCHAR(100) NOT NULL, -- Lab, Radiology, Cardiology, Prescriptions, Other
    file_name VARCHAR(255) NOT NULL,
    file_url TEXT NOT NULL,
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. FOLLOWUPS TABLE
CREATE TABLE followups (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    clinic_id UUID NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    status VARCHAR(50) DEFAULT 'Scheduled', -- Scheduled, Completed, Cancelled
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 9. WHATSAPP LOGS TABLE
CREATE TABLE whatsapp_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    clinic_id UUID NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
    recipient_phone VARCHAR(20) NOT NULL,
    message_type VARCHAR(50) NOT NULL, -- Welcome, Rx, Bill, Follow-up
    status VARCHAR(50) DEFAULT 'pending', -- pending, sent, delivered, read
    payload JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for optimized querying
CREATE INDEX idx_profiles_clinic ON profiles(clinic_id);
CREATE INDEX idx_patients_clinic ON patients(clinic_id);
CREATE INDEX idx_patients_phone ON patients(phone);
CREATE INDEX idx_appointments_clinic_date ON appointments(clinic_id, appointment_date);
CREATE INDEX idx_prescriptions_patient ON prescriptions(patient_id);
CREATE INDEX idx_bills_clinic ON bills(clinic_id);
CREATE INDEX idx_bills_invoice ON bills(invoice_no);
CREATE INDEX idx_reports_patient ON reports(patient_id);
CREATE INDEX idx_followups_date ON followups(date);

-- Trigger to automatically create profile on sign up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, clinic_id, name, role)
  VALUES (
    new.id,
    COALESCE((new.raw_user_meta_data->>'clinic_id')::uuid, NULL),
    COALESCE(new.raw_user_meta_data->>'name', 'New User'),
    COALESCE((new.raw_user_meta_data->>'role')::user_role, 'staff'::user_role)
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Enable Row Level Security (RLS) on all public tables
ALTER TABLE clinics ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE prescriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE bills ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE followups ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_logs ENABLE ROW LEVEL SECURITY;

-- Dynamic Policy Helper Functions
CREATE OR REPLACE FUNCTION public.get_user_clinic_id()
RETURNS UUID AS $$
  SELECT clinic_id FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER;

-- Multi-Clinic Data Isolation Security Policies
-- Clinics policies
CREATE POLICY "Users can view their own clinic details" ON clinics
    FOR SELECT USING (id = public.get_user_clinic_id());

CREATE POLICY "Super Admins can manage clinics" ON clinics
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE profiles.id = auth.uid() AND profiles.role = 'super_admin'::user_role
        )
    );

-- Profiles policies
CREATE POLICY "Users can view profiles in their clinic" ON profiles
    FOR SELECT USING (clinic_id = public.get_user_clinic_id());

CREATE POLICY "Clinic Admins can update profiles in their clinic" ON profiles
    FOR UPDATE USING (clinic_id = public.get_user_clinic_id());

-- Patients policies
CREATE POLICY "Users can read clinic patients" ON patients
    FOR SELECT USING (clinic_id = public.get_user_clinic_id());

CREATE POLICY "Users can insert clinic patients" ON patients
    FOR INSERT WITH CHECK (clinic_id = public.get_user_clinic_id());

CREATE POLICY "Users can update clinic patients" ON patients
    FOR UPDATE USING (clinic_id = public.get_user_clinic_id());

CREATE POLICY "Users can delete clinic patients" ON patients
    FOR DELETE USING (clinic_id = public.get_user_clinic_id());

-- Appointments policies
CREATE POLICY "Users can read clinic appointments" ON appointments
    FOR SELECT USING (clinic_id = public.get_user_clinic_id());

CREATE POLICY "Users can insert clinic appointments" ON appointments
    FOR INSERT WITH CHECK (clinic_id = public.get_user_clinic_id());

CREATE POLICY "Users can update clinic appointments" ON appointments
    FOR UPDATE USING (clinic_id = public.get_user_clinic_id());

-- Prescriptions policies
CREATE POLICY "Users can read clinic prescriptions" ON prescriptions
    FOR SELECT USING (clinic_id = public.get_user_clinic_id());

CREATE POLICY "Doctors can manage prescriptions" ON prescriptions
    FOR ALL USING (
        clinic_id = public.get_user_clinic_id() AND 
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE profiles.id = auth.uid() AND profiles.role IN ('doctor'::user_role, 'clinic_admin'::user_role)
        )
    );

-- Bills policies
CREATE POLICY "Users can read clinic bills" ON bills
    FOR SELECT USING (clinic_id = public.get_user_clinic_id());

CREATE POLICY "Users can manage clinic bills" ON bills
    FOR ALL USING (clinic_id = public.get_user_clinic_id());

-- Reports policies
CREATE POLICY "Users can read clinic reports" ON reports
    FOR SELECT USING (clinic_id = public.get_user_clinic_id());

CREATE POLICY "Users can manage clinic reports" ON reports
    FOR ALL USING (clinic_id = public.get_user_clinic_id());

-- Followups policies
CREATE POLICY "Users can read clinic followups" ON followups
    FOR SELECT USING (clinic_id = public.get_user_clinic_id());

CREATE POLICY "Users can manage clinic followups" ON followups
    FOR ALL USING (clinic_id = public.get_user_clinic_id());

-- WhatsApp logs policies
CREATE POLICY "Users can view clinic WhatsApp logs" ON whatsapp_logs
    FOR SELECT USING (clinic_id = public.get_user_clinic_id());

CREATE POLICY "Users can insert clinic WhatsApp logs" ON whatsapp_logs
    FOR INSERT WITH CHECK (clinic_id = public.get_user_clinic_id());
