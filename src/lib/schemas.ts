import { z } from 'zod'

// User schemas
export const signUpSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  phone: z.string().optional(),
  role: z.enum(['doctor', 'manager'], {
    required_error: 'Please select your role',
  }),
})

export const signInSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

export const profileSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  phone: z.string().optional(),
  role: z.enum(['admin', 'doctor', 'manager']).optional(),
})

// Patient schemas
export const patientSchema = z.object({
  full_name: z.string().min(2, 'Full name must be at least 2 characters'),
  date_of_birth: z.string().optional(),
  gender: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  address: z.string().optional(),
  medical_history: z.string().optional(),
})

// Encounter schemas
export const encounterSchema = z.object({
  patientId: z.string().uuid('Invalid patient ID'),
})

// Structured notes schema (what Gemini should return)
export const structuredNotesSchema = z.object({
  patientName: z.string(),
  chiefComplaint: z.string(),
  historyOfPresentIllness: z.string(),
  reviewOfSystems: z.object({
    cardiovascular: z.string().optional(),
    respiratory: z.string().optional(),
    gastrointestinal: z.string().optional(),
    neurological: z.string().optional(),
    musculoskeletal: z.string().optional(),
    skin: z.string().optional(),
    other: z.string().optional(),
  }),
  physicalExamination: z.object({
    vitalSigns: z.object({
      bloodPressure: z.string().optional(),
      heartRate: z.string().optional(),
      temperature: z.string().optional(),
      respiratoryRate: z.string().optional(),
      oxygenSaturation: z.string().optional(),
    }),
    generalAppearance: z.string().optional(),
    cardiovascular: z.string().optional(),
    respiratory: z.string().optional(),
    abdominal: z.string().optional(),
    neurological: z.string().optional(),
    extremities: z.string().optional(),
  }),
  assessment: z.array(z.string()),
  plan: z.array(z.string()),
  medications: z.array(z.object({
    name: z.string(),
    dosage: z.string(),
    frequency: z.string(),
    duration: z.string().optional(),
  })).optional(),
  followUp: z.string().optional(),
})

// Analysis schema (what Gemini should return for medical analysis)
export const analysisSchema = z.object({
  summary: z.string(),
  keyRisks: z.array(z.string()),
  differentialDiagnosis: z.array(z.string()),
  recommendedNextSteps: z.array(z.string()),
  safetyFlags: z.array(z.string()),
  confidence: z.number().min(0).max(1),
  clinicalNotes: z.string(),
})

export type SignUpData = z.infer<typeof signUpSchema>
export type SignInData = z.infer<typeof signInSchema>
export type ProfileData = z.infer<typeof profileSchema>
export type PatientData = z.infer<typeof patientSchema>
export type EncounterData = z.infer<typeof encounterSchema>
export type StructuredNotesData = z.infer<typeof structuredNotesSchema>
export type AnalysisData = z.infer<typeof analysisSchema>

