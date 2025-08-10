-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create custom types
CREATE TYPE user_role AS ENUM ('admin', 'doctor', 'manager');
CREATE TYPE encounter_status AS ENUM ('uploaded', 'transcribed', 'parsed', 'analyzed');

-- Create profiles table
CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'doctor',
  phone TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create patients table
CREATE TABLE patients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  doctor_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  date_of_birth DATE,
  gender TEXT,
  phone TEXT,
  email TEXT,
  address TEXT,
  medical_history TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create encounters table
CREATE TABLE encounters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
  doctor_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  status encounter_status DEFAULT 'uploaded',
  audio_url TEXT,
  storage_path TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create transcripts table
CREATE TABLE transcripts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  encounter_id UUID REFERENCES encounters(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  confidence_score DECIMAL(3,2),
  language_code TEXT DEFAULT 'en-US',
  model_used TEXT,
  processing_time_ms INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create structured_notes table
CREATE TABLE structured_notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  encounter_id UUID REFERENCES encounters(id) ON DELETE CASCADE,
  json_data JSONB NOT NULL,
  model_used TEXT,
  processing_time_ms INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create analyses table
CREATE TABLE analyses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  encounter_id UUID REFERENCES encounters(id) ON DELETE CASCADE,
  summary TEXT,
  key_risks TEXT[],
  differential_diagnosis TEXT[],
  recommended_next_steps TEXT[],
  safety_flags TEXT[],
  json_full JSONB,
  model_used TEXT,
  processing_time_ms INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create notifications table
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  encounter_id UUID REFERENCES encounters(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT DEFAULT 'info',
  read_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create audit_logs table
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  table_name TEXT,
  record_id UUID,
  old_values JSONB,
  new_values JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_profiles_user_id ON profiles(user_id);
CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_patients_doctor_id ON patients(doctor_id);
CREATE INDEX idx_encounters_patient_id ON encounters(patient_id);
CREATE INDEX idx_encounters_doctor_id ON encounters(doctor_id);
CREATE INDEX idx_encounters_status ON encounters(status);
CREATE INDEX idx_transcripts_encounter_id ON transcripts(encounter_id);
CREATE INDEX idx_structured_notes_encounter_id ON structured_notes(encounter_id);
CREATE INDEX idx_analyses_encounter_id ON analyses(encounter_id);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_encounter_id ON notifications(encounter_id);
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE encounters ENABLE ROW LEVEL SECURITY;
ALTER TABLE transcripts ENABLE ROW LEVEL SECURITY;
ALTER TABLE structured_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Helper functions for RLS
CREATE OR REPLACE FUNCTION is_admin(user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.user_id = is_admin.user_id 
    AND profiles.role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION is_manager(user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.user_id = is_manager.user_id 
    AND profiles.role = 'manager'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION is_doctor(user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.user_id = is_doctor.user_id 
    AND profiles.role = 'doctor'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION get_user_profile_id(user_id UUID)
RETURNS UUID AS $$
BEGIN
  RETURN (
    SELECT id FROM profiles 
    WHERE profiles.user_id = get_user_profile_id.user_id
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- RLS Policies for profiles
CREATE POLICY "Users can view their own profile" ON profiles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile" ON profiles
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all profiles" ON profiles
  FOR SELECT USING (is_admin(auth.uid()));

CREATE POLICY "Admins can update all profiles" ON profiles
  FOR UPDATE USING (is_admin(auth.uid()));

-- RLS Policies for patients
CREATE POLICY "Doctors can view their own patients" ON patients
  FOR SELECT USING (
    doctor_id = get_user_profile_id(auth.uid()) OR
    is_admin(auth.uid()) OR
    is_manager(auth.uid())
  );

CREATE POLICY "Doctors can insert their own patients" ON patients
  FOR INSERT WITH CHECK (
    doctor_id = get_user_profile_id(auth.uid())
  );

CREATE POLICY "Doctors can update their own patients" ON patients
  FOR UPDATE USING (
    doctor_id = get_user_profile_id(auth.uid()) OR
    is_admin(auth.uid())
  );

CREATE POLICY "Doctors can delete their own patients" ON patients
  FOR DELETE USING (
    doctor_id = get_user_profile_id(auth.uid()) OR
    is_admin(auth.uid())
  );

-- RLS Policies for encounters
CREATE POLICY "Doctors can view their own encounters" ON encounters
  FOR SELECT USING (
    doctor_id = get_user_profile_id(auth.uid()) OR
    is_admin(auth.uid()) OR
    is_manager(auth.uid())
  );

CREATE POLICY "Doctors can insert their own encounters" ON encounters
  FOR INSERT WITH CHECK (
    doctor_id = get_user_profile_id(auth.uid())
  );

CREATE POLICY "Doctors can update their own encounters" ON encounters
  FOR UPDATE USING (
    doctor_id = get_user_profile_id(auth.uid()) OR
    is_admin(auth.uid())
  );

-- RLS Policies for transcripts
CREATE POLICY "Users can view transcripts for accessible encounters" ON transcripts
  FOR SELECT USING (
    encounter_id IN (
      SELECT id FROM encounters WHERE
        doctor_id = get_user_profile_id(auth.uid()) OR
        is_admin(auth.uid()) OR
        is_manager(auth.uid())
    )
  );

CREATE POLICY "Service role can insert transcripts" ON transcripts
  FOR INSERT WITH CHECK (true);

-- RLS Policies for structured_notes
CREATE POLICY "Users can view structured notes for accessible encounters" ON structured_notes
  FOR SELECT USING (
    encounter_id IN (
      SELECT id FROM encounters WHERE
        doctor_id = get_user_profile_id(auth.uid()) OR
        is_admin(auth.uid()) OR
        is_manager(auth.uid())
    )
  );

CREATE POLICY "Service role can insert structured notes" ON structured_notes
  FOR INSERT WITH CHECK (true);

-- RLS Policies for analyses
CREATE POLICY "Users can view analyses for accessible encounters" ON analyses
  FOR SELECT USING (
    encounter_id IN (
      SELECT id FROM encounters WHERE
        doctor_id = get_user_profile_id(auth.uid()) OR
        is_admin(auth.uid()) OR
        is_manager(auth.uid())
    )
  );

CREATE POLICY "Service role can insert analyses" ON analyses
  FOR INSERT WITH CHECK (true);

-- RLS Policies for notifications
CREATE POLICY "Users can view their own notifications" ON notifications
  FOR SELECT USING (
    user_id = get_user_profile_id(auth.uid()) OR
    is_admin(auth.uid())
  );

CREATE POLICY "Service role can insert notifications" ON notifications
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update their own notifications" ON notifications
  FOR UPDATE USING (
    user_id = get_user_profile_id(auth.uid())
  );

-- RLS Policies for audit_logs
CREATE POLICY "Admins can view all audit logs" ON audit_logs
  FOR SELECT USING (is_admin(auth.uid()));

CREATE POLICY "Service role can insert audit logs" ON audit_logs
  FOR INSERT WITH CHECK (true);

-- Create triggers for audit logging
CREATE OR REPLACE FUNCTION audit_trigger_function()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO audit_logs (user_id, action, table_name, record_id, new_values)
    VALUES (
      CASE WHEN auth.uid() IS NOT NULL THEN get_user_profile_id(auth.uid()) ELSE NULL END,
      'INSERT',
      TG_TABLE_NAME,
      NEW.id,
      to_jsonb(NEW)
    );
    RETURN NEW;
  ELSIF TG_OP = 'UPDATE' THEN
    INSERT INTO audit_logs (user_id, action, table_name, record_id, old_values, new_values)
    VALUES (
      CASE WHEN auth.uid() IS NOT NULL THEN get_user_profile_id(auth.uid()) ELSE NULL END,
      'UPDATE',
      TG_TABLE_NAME,
      NEW.id,
      to_jsonb(OLD),
      to_jsonb(NEW)
    );
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    INSERT INTO audit_logs (user_id, action, table_name, record_id, old_values)
    VALUES (
      CASE WHEN auth.uid() IS NOT NULL THEN get_user_profile_id(auth.uid()) ELSE NULL END,
      'DELETE',
      TG_TABLE_NAME,
      OLD.id,
      to_jsonb(OLD)
    );
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create audit triggers for important tables
CREATE TRIGGER audit_profiles_trigger
  AFTER INSERT OR UPDATE OR DELETE ON profiles
  FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER audit_patients_trigger
  AFTER INSERT OR UPDATE OR DELETE ON patients
  FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER audit_encounters_trigger
  AFTER INSERT OR UPDATE OR DELETE ON encounters
  FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

-- Create function to handle new user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (user_id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'Unknown'),
    'doctor'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
