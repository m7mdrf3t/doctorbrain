'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, Calendar, Phone, Mail, MapPin, FileText } from 'lucide-react'
import Link from 'next/link'

interface Patient {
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

interface Encounter {
  id: string
  status: string
  created_at: string
}

export default function PatientDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { profile, getAccessToken } = useAuth()
  const [patient, setPatient] = useState<Patient | null>(null)
  const [encounters, setEncounters] = useState<Encounter[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const patientId = params.id as string

  useEffect(() => {
    const fetchPatientData = async () => {
      try {
        // Fetch patient details
        const patientResponse = await fetch(`/api/patients/${patientId}`, {
          headers: {
            'Authorization': `Bearer ${getAccessToken()}`
          }
        })

        if (!patientResponse.ok) {
          throw new Error('Failed to fetch patient data')
        }

        const patientData = await patientResponse.json()
        setPatient(patientData)

        // Fetch patient encounters
        const encountersResponse = await fetch(`/api/patients/${patientId}/encounters`, {
          headers: {
            'Authorization': `Bearer ${getAccessToken()}`
          }
        })

        if (encountersResponse.ok) {
          const encountersData = await encountersResponse.json()
          setEncounters(encountersData)
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred')
      } finally {
        setLoading(false)
      }
    }

    if (patientId && profile) {
      fetchPatientData()
    }
  }, [patientId, profile, getAccessToken])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'uploaded': return 'bg-blue-100 text-blue-800'
      case 'transcribed': return 'bg-yellow-100 text-yellow-800'
      case 'parsed': return 'bg-purple-100 text-purple-800'
      case 'analyzed': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading patient...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={() => router.push('/doctor')}>
            Back to Dashboard
          </Button>
        </div>
      </div>
    )
  }

  if (!patient) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Patient not found</p>
          <Button onClick={() => router.push('/doctor')}>
            Back to Dashboard
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="mb-6">
          <Link href="/doctor" className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Link>
        </div>

        {/* Patient Info */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-2xl">{patient.full_name}</CardTitle>
                <CardDescription>
                  Patient since {formatDate(patient.created_at)}
                </CardDescription>
              </div>
              <Link href={`/doctor/encounters/new?patientId=${patient.id}`}>
                <Button>
                  <FileText className="w-4 h-4 mr-2" />
                  New Encounter
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Basic Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Basic Information</h3>
                <div className="space-y-3">
                  {patient.date_of_birth && (
                    <div className="flex items-center text-sm">
                      <Calendar className="w-4 h-4 mr-2 text-gray-500" />
                      <span className="font-medium">Date of Birth:</span>
                      <span className="ml-2">{formatDate(patient.date_of_birth)}</span>
                    </div>
                  )}
                  {patient.gender && (
                    <div className="flex items-center text-sm">
                      <span className="font-medium">Gender:</span>
                      <span className="ml-2">{patient.gender}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Contact Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Contact Information</h3>
                <div className="space-y-3">
                  {patient.phone && (
                    <div className="flex items-center text-sm">
                      <Phone className="w-4 h-4 mr-2 text-gray-500" />
                      <span>{patient.phone}</span>
                    </div>
                  )}
                  {patient.email && (
                    <div className="flex items-center text-sm">
                      <Mail className="w-4 h-4 mr-2 text-gray-500" />
                      <span>{patient.email}</span>
                    </div>
                  )}
                  {patient.address && (
                    <div className="flex items-start text-sm">
                      <MapPin className="w-4 h-4 mr-2 text-gray-500 mt-0.5" />
                      <span>{patient.address}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Medical History */}
            {patient.medical_history && (
              <div className="mt-6">
                <h3 className="text-lg font-medium mb-3">Medical History</h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-gray-700 whitespace-pre-wrap">{patient.medical_history}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Encounters */}
        <Card>
          <CardHeader>
            <CardTitle>Encounters</CardTitle>
            <CardDescription>
              All medical encounters for this patient
            </CardDescription>
          </CardHeader>
          <CardContent>
            {encounters.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No encounters yet</p>
                <p className="text-sm text-gray-400 mt-1">
                  Create the first encounter to start recording medical notes
                </p>
                <Link href={`/doctor/encounters/new?patientId=${patient.id}`}>
                  <Button className="mt-4">
                    <FileText className="w-4 h-4 mr-2" />
                    Create First Encounter
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {encounters.map((encounter) => (
                  <div
                    key={encounter.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                  >
                    <div>
                      <p className="font-medium">Encounter #{encounter.id.slice(0, 8)}</p>
                      <p className="text-sm text-gray-600">
                        {formatDateTime(encounter.created_at)}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(encounter.status)}`}>
                        {encounter.status}
                      </span>
                      <Link href={`/doctor/encounters/${encounter.id}`}>
                        <Button variant="outline" size="sm">
                          View
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

