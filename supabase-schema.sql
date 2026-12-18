-- ==============================================================================
-- GARIX CLINIC OS: SUPABASE SCHEMA & REALTIME SETUP
-- Run this script in your Supabase SQL Editor (https://supabase.com/dashboard)
-- ==============================================================================

-- 1. Create Appointments Table
CREATE TABLE IF NOT EXISTS public.appointments (
  id TEXT PRIMARY KEY,
  clinic_id TEXT NOT NULL DEFAULT 'garix-clinic',
  token_number INTEGER NOT NULL,
  patient_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  concern_id TEXT NOT NULL,
  concern_title TEXT NOT NULL,
  chair TEXT NOT NULL,
  date TEXT NOT NULL,
  time_slot TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'waiting', 'in_chair', 'completed', 'cancelled')),
  created_at TEXT NOT NULL,
  estimated_wait_minutes INTEGER DEFAULT 15,
  inserted_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Enable Row Level Security (RLS) & Allow Public Read/Write for Clinic OS Demo
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read on appointments"
  ON public.appointments FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert on appointments"
  ON public.appointments FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update on appointments"
  ON public.appointments FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete on appointments"
  ON public.appointments FOR DELETE
  USING (true);

-- 3. Enable Realtime Publications for instant live queue WebSocket broadcast
ALTER PUBLICATION supabase_realtime ADD TABLE public.appointments;

-- 4. Initial Seed Data (Optional for immediate testing)
INSERT INTO public.appointments (id, clinic_id, token_number, patient_name, phone, concern_id, concern_title, chair, date, time_slot, status, created_at, estimated_wait_minutes)
VALUES
  ('apt-1', 'garix-clinic', 12, 'Rohan Deshmukh', '+91 98220 14589', 'consultation', 'General Consultation & Checkup', 'Room 1 (Consultation)', TO_CHAR(NOW(), 'YYYY-MM-DD'), '10:00 AM', 'in_chair', '09:40 AM', 0),
  ('apt-2', 'garix-clinic', 13, 'Pooja Kulkarni', '+91 94230 77120', 'procedure', 'Outpatient Procedure & Care', 'Procedure Suite 2', TO_CHAR(NOW(), 'YYYY-MM-DD'), '10:30 AM', 'waiting', '10:15 AM', 8),
  ('apt-3', 'garix-clinic', 14, 'Vikram Joshi', '+91 98501 32984', 'followup', 'Follow-up & Report Review', 'Room 1 (Consultation)', TO_CHAR(NOW(), 'YYYY-MM-DD'), '10:45 AM', 'waiting', '10:25 AM', 20),
  ('apt-4', 'garix-clinic', 15, 'Neha Shinde', '+91 97644 89201', 'acute', 'Acute Pain or Sudden Symptoms', 'Room 1 (Consultation)', TO_CHAR(NOW(), 'YYYY-MM-DD'), '11:15 AM', 'confirmed', '09:00 AM', 45)
ON CONFLICT (id) DO NOTHING;
