'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, Mic, Square, Play, Pause, RotateCcw, LogOut } from 'lucide-react'
import Link from 'next/link'

interface Patient {
  id: string
  full_name: string
  date_of_birth?: string
}

export default function NewEncounterPage() {
  const router = useRouter()
  const { profile, getAccessToken, signOut } = useAuth()
  const [patients, setPatients] = useState<Patient[]>([])
  const [selectedPatientId, setSelectedPatientId] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [isRecording, setIsRecording] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null)
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null)
  const [encounterId, setEncounterId] = useState<string | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const audioRef = useRef<HTMLAudioElement>(null)

  const handleLogout = async () => {
    console.log('🔍 Doctor New Encounter Debug - Logout button clicked')
    try {
      await signOut()
      console.log('✅ Doctor New Encounter Debug - Logout successful')
    } catch (error) {
      console.error('❌ Doctor New Encounter Debug - Logout error:', error)
      // Force redirect even if there's an error
      window.location.href = '/signin'
    }
  }

  // Fetch patients on component mount
  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const response = await fetch('/api/patients', {
          headers: {
            'Authorization': `Bearer ${getAccessToken()}`
          }
        })
        
        if (response.ok) {
          const data = await response.json()
          setPatients(data.patients || [])
        }
      } catch (error) {
        console.error('Error fetching patients:', error)
      }
    }

    if (profile) {
      fetchPatients()
    }
  }, [profile, getAccessToken])

  // Timer for recording
  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingTime(prev => prev + 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isRecording])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const startRecording = async () => {
    if (!selectedPatientId) {
      setError('Please select a patient first')
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      })
      const chunks: Blob[] = []

      recorder.ondataavailable = (event) => {
        chunks.push(event.data)
      }

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' })
        setAudioBlob(blob)
        const url = URL.createObjectURL(blob)
        setAudioUrl(url)
        stream.getTracks().forEach(track => track.stop())
      }

      setMediaRecorder(recorder)
      recorder.start()
      setIsRecording(true)
      setRecordingTime(0)
      setError('')
    } catch (err) {
      console.error('Recording error:', err)
      setError('Failed to access microphone. Please check permissions and try again.')
    }
  }

  const stopRecording = () => {
    if (mediaRecorder && isRecording) {
      mediaRecorder.stop()
      setIsRecording(false)
    }
  }

  const playAudio = () => {
    if (audioRef.current) {
      audioRef.current.play()
      setIsPlaying(true)
    }
  }

  const pauseAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause()
      setIsPlaying(false)
    }
  }

  const resetRecording = () => {
    setAudioBlob(null)
    setAudioUrl(null)
    setRecordingTime(0)
    setIsPlaying(false)
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl)
    }
  }

  const createEncounter = async () => {
    if (!selectedPatientId) {
      setError('Please select a patient')
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const response = await fetch('/api/encounters', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getAccessToken()}`
        },
        body: JSON.stringify({ patientId: selectedPatientId })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to create encounter')
      }

      const data = await response.json()
      setEncounterId(data.encounterId)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  const uploadAudio = async () => {
    if (!audioBlob || !encounterId) {
      setError('No audio recorded or encounter not created')
      return
    }

    setIsLoading(true)
    setError('')

    try {
      // Get upload URL
      const urlResponse = await fetch(`/api/encounters/${encounterId}/upload-url`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${getAccessToken()}`
        }
      })

      if (!urlResponse.ok) {
        const errorData = await urlResponse.json()
        throw new Error(errorData.error || 'Failed to get upload URL')
      }

      const { uploadUrl } = await urlResponse.json()

      // Upload audio file to Supabase storage
      const uploadResponse = await fetch(uploadUrl, {
        method: 'PUT',
        body: audioBlob,
        headers: {
          'Content-Type': 'audio/webm'
        }
      })

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload audio')
      }

      // Start processing
      const processResponse = await fetch(`/api/encounters/${encounterId}/process`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${getAccessToken()}`
        }
      })

      if (!processResponse.ok) {
        throw new Error('Failed to start processing')
      }

      router.push(`/doctor/encounters/${encounterId}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  if (!profile) {
    return <div>Loading...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="mb-6 flex justify-between items-center">
          <Link href="/doctor" className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Link>
          <Button variant="outline" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>New Encounter</CardTitle>
            <CardDescription>
              Select a patient and record your medical notes using voice recording
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Patient Selection */}
            <div>
              <label className="text-sm font-medium mb-2 block">Select Patient *</label>
              <select
                value={selectedPatientId}
                onChange={(e) => setSelectedPatientId(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                required
              >
                <option value="">Choose a patient...</option>
                {patients.map((patient) => (
                  <option key={patient.id} value={patient.id}>
                    {patient.full_name}
                    {patient.date_of_birth && ` (${patient.date_of_birth})`}
                  </option>
                ))}
              </select>
            </div>

            {/* Recording Section */}
            <div className="border rounded-lg p-6 bg-gradient-to-br from-blue-50 to-indigo-50">
              <h3 className="text-lg font-medium mb-4 flex items-center">
                <Mic className="w-5 h-5 mr-2 text-blue-600" />
                Voice Recording
              </h3>
              
              {!encounterId && (
                <div className="mb-6">
                  <p className="text-sm text-gray-600 mb-3">
                    First, create an encounter for the selected patient to start recording.
                  </p>
                  <Button
                    onClick={createEncounter}
                    disabled={isLoading || !selectedPatientId}
                    className="w-full"
                  >
                    {isLoading ? 'Creating Encounter...' : 'Create Encounter'}
                  </Button>
                </div>
              )}

              {encounterId && (
                <div className="space-y-6">
                  {/* Recording Controls */}
                  <div className="flex items-center justify-center space-x-4">
                    {!isRecording ? (
                      <Button
                        onClick={startRecording}
                        disabled={isLoading}
                        className="flex items-center space-x-2 bg-red-600 hover:bg-red-700"
                        size="lg"
                      >
                        <Mic className="w-5 h-5" />
                        Start Recording
                      </Button>
                    ) : (
                      <Button
                        onClick={stopRecording}
                        variant="destructive"
                        className="flex items-center space-x-2"
                        size="lg"
                      >
                        <Square className="w-5 h-5" />
                        Stop Recording
                      </Button>
                    )}
                  </div>

                  {/* Recording Timer */}
                  {isRecording && (
                    <div className="text-center">
                      <div className="text-3xl font-mono font-bold text-red-600 mb-2">
                        {formatTime(recordingTime)}
                      </div>
                      <div className="flex items-center justify-center space-x-2">
                        <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                        <p className="text-sm text-gray-600">Recording in progress...</p>
                      </div>
                    </div>
                  )}

                  {/* Audio Preview */}
                  {audioBlob && !isRecording && (
                    <div className="space-y-4">
                      <div className="text-center">
                        <div className="text-lg font-semibold text-green-600 mb-2">
                          ✓ Recording Completed!
                        </div>
                        <p className="text-sm text-gray-600 mb-4">
                          Duration: {formatTime(recordingTime)}
                        </p>
                        
                        {/* Audio Player */}
                        <div className="bg-white rounded-lg p-4 border">
                          <audio
                            ref={audioRef}
                            src={audioUrl || undefined}
                            onEnded={() => setIsPlaying(false)}
                            onPause={() => setIsPlaying(false)}
                            onPlay={() => setIsPlaying(true)}
                            className="w-full"
                          />
                          <div className="flex items-center justify-center space-x-3">
                            {!isPlaying ? (
                              <Button
                                onClick={playAudio}
                                variant="outline"
                                size="sm"
                                className="flex items-center space-x-2"
                              >
                                <Play className="w-4 h-4" />
                                Play
                              </Button>
                            ) : (
                              <Button
                                onClick={pauseAudio}
                                variant="outline"
                                size="sm"
                                className="flex items-center space-x-2"
                              >
                                <Pause className="w-4 h-4" />
                                Pause
                              </Button>
                            )}
                            <Button
                              onClick={resetRecording}
                              variant="outline"
                              size="sm"
                              className="flex items-center space-x-2"
                            >
                              <RotateCcw className="w-4 h-4" />
                              Re-record
                            </Button>
                          </div>
                        </div>
                      </div>
                      
                      <Button
                        onClick={uploadAudio}
                        disabled={isLoading}
                        className="w-full bg-green-600 hover:bg-green-700"
                        size="lg"
                      >
                        {isLoading ? 'Uploading & Processing...' : 'Upload & Process Audio'}
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {error && (
              <div className="text-sm text-red-500 bg-red-50 p-3 rounded-md border border-red-200">
                {error}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

