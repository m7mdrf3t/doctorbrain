/**
 * DoctorBrain API Client
 * Use this client in your mobile app for easy API integration
 */

export interface ApiResponse<T = unknown> {
  data?: T
  error?: string
  message?: string
}

export interface Patient {
  id: string
  full_name: string
  date_of_birth?: string
  gender?: string
  phone?: string
  email?: string
  address?: string
  medical_history?: string
  created_at: string
}

export interface Encounter {
  id: string
  patient_id: string
  status: 'created' | 'recording' | 'uploaded' | 'transcribed' | 'parsed' | 'analyzed' | 'failed'
  created_at: string
  patients?: Patient
  transcript?: {
    text: string
    confidence: number
  }
  structured_notes?: Record<string, unknown>
  analysis?: {
    summary: string
    differential_diagnosis: string[]
    recommendations: string[]
  }
}

export interface Notification {
  id: string
  type: string
  title: string
  message: string
  encounter_id?: string
  created_at: string
  read: boolean
}

export class DoctorBrainAPI {
  private baseUrl: string
  private token: string | null = null

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.replace(/\/$/, '') // Remove trailing slash
  }

  setToken(token: string) {
    this.token = token
  }

  clearToken() {
    this.token = null
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    }

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      })

      const data = await response.json()

      if (!response.ok) {
        return {
          error: data.error || `HTTP ${response.status}`,
          message: data.message,
        }
      }

      return { data }
    } catch (error) {
      return {
        error: error instanceof Error ? error.message : 'Network error',
      }
    }
  }

  // Authentication
  async signUp(email: string, password: string, fullName: string, phone?: string) {
    return this.request('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        email,
        password,
        fullName,
        phone,
      }),
    })
  }

  async signIn(email: string, password: string) {
    const response = await this.request<{
      user: Record<string, unknown>
      access_token: string
    }>('/auth/signin', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })

    if (response.data?.access_token) {
      this.setToken(response.data.access_token)
    }

    return response
  }

  // Patients
  async getPatients() {
    return this.request<{ patients: Patient[] }>('/patients')
  }

  async createPatient(patientData: Omit<Patient, 'id' | 'created_at'>) {
    return this.request<{ patient: Patient }>('/patients', {
      method: 'POST',
      body: JSON.stringify(patientData),
    })
  }

  async getPatient(patientId: string) {
    return this.request<{ patient: Patient }>(`/patients/${patientId}`)
  }

  async getPatientEncounters(patientId: string) {
    return this.request<{ encounters: Encounter[] }>(`/patients/${patientId}/encounters`)
  }

  // Encounters
  async getEncounters() {
    return this.request<{ encounters: Encounter[] }>('/encounters')
  }

  async createEncounter(patientId: string) {
    return this.request<{ encounter: Encounter }>('/encounters', {
      method: 'POST',
      body: JSON.stringify({ patientId }),
    })
  }

  async getEncounter(encounterId: string) {
    return this.request<{ encounter: Encounter }>(`/encounters/${encounterId}`)
  }

  async getUploadUrl(encounterId: string, filename: string) {
    return this.request<{
      upload_url: string
      file_path: string
    }>(`/encounters/${encounterId}/upload-url`, {
      method: 'POST',
      body: JSON.stringify({ filename }),
    })
  }

  async processEncounter(encounterId: string) {
    return this.request(`/encounters/${encounterId}/process`, {
      method: 'POST',
    })
  }

  // Notifications
  async getNotifications() {
    return this.request<{ notifications: Notification[] }>('/me/notifications')
  }

  // Recording Management
  async startRecording(encounterId: string) {
    return this.request<{
      recording_session_id: string
      encounter_id: string
      message: string
    }>(`/encounters/${encounterId}/start-recording`, {
      method: 'POST',
    })
  }

  async stopRecording(encounterId: string, audioData: string, durationSeconds: number, recordingSessionId: string) {
    return this.request<{
      encounter_id: string
      audio_file_path: string
      audio_file_url: string
      duration_seconds: number
      message: string
    }>(`/encounters/${encounterId}/stop-recording`, {
      method: 'POST',
      body: JSON.stringify({
        audio_data: audioData,
        duration_seconds: durationSeconds,
        recording_session_id: recordingSessionId
      }),
    })
  }

  async getRecordingStatus(encounterId: string) {
    return this.request<{
      encounter_id: string
      status: string
      recording_session_id: string | null
      recording_started_at: string | null
      recording_ended_at: string | null
      recording_duration_seconds: number
      audio_file_path: string | null
      audio_file_url: string | null
      is_recording: boolean
      can_start_recording: boolean
      can_stop_recording: boolean
    }>(`/encounters/${encounterId}/recording-status`)
  }

  // Audio Upload Helper (Legacy - for external file uploads)
  async uploadAudio(encounterId: string, audioFile: File | Blob, filename: string) {
    // Step 1: Get upload URL
    const urlResponse = await this.getUploadUrl(encounterId, filename)
    if (urlResponse.error) {
      return urlResponse
    }

    // Step 2: Upload file
    try {
      const uploadResponse = await fetch(urlResponse.data!.upload_url, {
        method: 'PUT',
        body: audioFile,
        headers: {
          'Content-Type': 'audio/webm', // Adjust based on your audio format
        },
      })

      if (!uploadResponse.ok) {
        return {
          error: `Upload failed: ${uploadResponse.status}`,
        }
      }

      // Step 3: Trigger processing
      return await this.processEncounter(encounterId)
    } catch (error) {
      return {
        error: error instanceof Error ? error.message : 'Upload failed',
      }
    }
  }
}

// Usage examples for mobile apps:

/*
// React Native Example
const api = new DoctorBrainAPI('https://your-domain.com/api');

// Sign in
const signIn = async () => {
  const response = await api.signIn('doctor@example.com', 'password');
  if (response.error) {
    console.error('Sign in failed:', response.error);
    return;
  }
  console.log('Signed in:', response.data);
};

// Get patients
const getPatients = async () => {
  const response = await api.getPatients();
  if (response.error) {
    console.error('Failed to get patients:', response.error);
    return;
  }
  console.log('Patients:', response.data?.patients);
};

// Upload audio
const uploadAudio = async (encounterId: string, audioFile: File) => {
  const response = await api.uploadAudio(encounterId, audioFile, 'recording.webm');
  if (response.error) {
    console.error('Upload failed:', response.error);
    return;
  }
  console.log('Upload successful');
};
*/

export default DoctorBrainAPI
