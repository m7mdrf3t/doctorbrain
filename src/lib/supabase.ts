import { createClient } from '@supabase/supabase-js'
import { JsonObject } from './types'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Server-side client with service role
export const createServerSupabaseClient = () => {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  })
}

// Server-side client with user context for RLS
export const createServerSupabaseClientWithUser = (accessToken: string) => {
  return createClient(supabaseUrl, supabaseAnonKey, {
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    }
  })
}

// Database types
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          user_id: string
          email: string
          full_name: string
          role: 'admin' | 'doctor' | 'manager'
          phone: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          email: string
          full_name: string
          role?: 'admin' | 'doctor' | 'manager'
          phone?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          email?: string
          full_name?: string
          role?: 'admin' | 'doctor' | 'manager'
          phone?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      patients: {
        Row: {
          id: string
          doctor_id: string
          full_name: string
          date_of_birth: string | null
          gender: string | null
          phone: string | null
          email: string | null
          address: string | null
          medical_history: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          doctor_id: string
          full_name: string
          date_of_birth?: string | null
          gender?: string | null
          phone?: string | null
          email?: string | null
          address?: string | null
          medical_history?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          doctor_id?: string
          full_name?: string
          date_of_birth?: string | null
          gender?: string | null
          phone?: string | null
          email?: string | null
          address?: string | null
          medical_history?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      encounters: {
        Row: {
          id: string
          patient_id: string
          doctor_id: string
          status: 'uploaded' | 'transcribed' | 'parsed' | 'analyzed'
          audio_url: string | null
          storage_path: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          patient_id: string
          doctor_id: string
          status?: 'uploaded' | 'transcribed' | 'parsed' | 'analyzed'
          audio_url?: string | null
          storage_path?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          patient_id?: string
          doctor_id?: string
          status?: 'uploaded' | 'transcribed' | 'parsed' | 'analyzed'
          audio_url?: string | null
          storage_path?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      transcripts: {
        Row: {
          id: string
          encounter_id: string
          content: string
          confidence_score: number | null
          language_code: string
          model_used: string | null
          processing_time_ms: number | null
          created_at: string
        }
        Insert: {
          id?: string
          encounter_id: string
          content: string
          confidence_score?: number | null
          language_code?: string
          model_used?: string | null
          processing_time_ms?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          encounter_id?: string
          content?: string
          confidence_score?: number | null
          language_code?: string
          model_used?: string | null
          processing_time_ms?: number | null
          created_at?: string
        }
      }
      structured_notes: {
        Row: {
          id: string
          encounter_id: string
          json_data: JsonObject
          model_used: string | null
          processing_time_ms: number | null
          created_at: string
        }
        Insert: {
          id?: string
          encounter_id: string
          json_data: JsonObject
          model_used?: string | null
          processing_time_ms?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          encounter_id?: string
          json_data?: JsonObject
          model_used?: string | null
          processing_time_ms?: number | null
          created_at?: string
        }
      }
      analyses: {
        Row: {
          id: string
          encounter_id: string
          summary: string | null
          key_risks: string[] | null
          differential_diagnosis: string[] | null
          recommended_next_steps: string[] | null
          safety_flags: string[] | null
          json_full: JsonObject
          model_used: string | null
          processing_time_ms: number | null
          created_at: string
        }
        Insert: {
          id?: string
          encounter_id: string
          summary?: string | null
          key_risks?: string[] | null
          differential_diagnosis?: string[] | null
          recommended_next_steps?: string[] | null
          safety_flags?: string[] | null
          json_full?: JsonObject
          model_used?: string | null
          processing_time_ms?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          encounter_id?: string
          summary?: string | null
          key_risks?: string[] | null
          differential_diagnosis?: string[] | null
          recommended_next_steps?: string[] | null
          safety_flags?: string[] | null
          json_full?: JsonObject
          model_used?: string | null
          processing_time_ms?: number | null
          created_at?: string
        }
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          encounter_id: string | null
          title: string
          message: string
          type: string
          read_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          encounter_id?: string | null
          title: string
          message: string
          type?: string
          read_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          encounter_id?: string | null
          title?: string
          message?: string
          type?: string
          read_at?: string | null
          created_at?: string
        }
      }
      audit_logs: {
        Row: {
          id: string
          user_id: string | null
          action: string
          table_name: string | null
          record_id: string | null
          old_values: JsonObject | null
          new_values: JsonObject | null
          ip_address: string | null
          user_agent: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          action: string
          table_name?: string | null
          record_id?: string | null
          old_values?: JsonObject | null
          new_values?: JsonObject | null
          ip_address?: string | null
          user_agent?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          action?: string
          table_name?: string | null
          record_id?: string | null
          old_values?: JsonObject | null
          new_values?: JsonObject | null
          ip_address?: string | null
          user_agent?: string | null
          created_at?: string
        }
      }
    }
  }
}
