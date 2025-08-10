'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, FileText, Brain, ClipboardList, User, Calendar } from 'lucide-react'
import Link from 'next/link'
import { JsonObject } from '@/lib/types'

interface Encounter {
  id: string
  status: string
  created_at: string
  patients: {
    full_name: string
    date_of_birth?: string
  }
  profiles?: {
    full_name: string
    email: string
  }
}

interface Transcript {
  content: string
  confidence_score: number
  language_code: string
  model_used: string
  created_at: string
}

interface StructuredNotes {
  json_data: JsonObject
  model_used: string
  created_at: string
}

interface Analysis {
  summary: string
  key_risks: string[]
  differential_diagnosis: string[]
  recommended_next_steps: string[]
  safety_flags: string[]
  json_full: JsonObject
  model_used: string
  created_at: string
}

type TabType = 'transcript' | 'structured' | 'analysis'

export default function ManagerEncounterDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { profile, getAccessToken } = useAuth()
  const [activeTab, setActiveTab] = useState<TabType>('transcript')
  const [encounter, setEncounter] = useState<Encounter | null>(null)
  const [transcript, setTranscript] = useState<Transcript | null>(null)
  const [structuredNotes, setStructuredNotes] = useState<StructuredNotes | null>(null)
  const [analysis, setAnalysis] = useState<Analysis | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const encounterId = params.id as string

  useEffect(() => {
    const fetchEncounterData = async () => {
      try {
        const response = await fetch(`/api/encounters/${encounterId}`, {
          headers: {
            'Authorization': `Bearer ${getAccessToken()}`
          }
        })

        if (!response.ok) {
          throw new Error('Failed to fetch encounter data')
        }

        const data = await response.json()
        setEncounter(data.encounter)
        setTranscript(data.transcript)
        setStructuredNotes(data.structuredNotes)
        setAnalysis(data.analysis)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred')
      } finally {
        setLoading(false)
      }
    }

    if (encounterId && profile) {
      fetchEncounterData()
    }
  }, [encounterId, profile, getAccessToken])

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
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const renderJsonData = (data: JsonObject, depth = 0): JSX.Element => {
    if (depth > 3) return <span className="text-gray-500">...</span>

    return (
      <div className={`${depth > 0 ? 'ml-4' : ''}`}>
        {Object.entries(data).map(([key, value]) => (
          <div key={key} className="mb-2">
            <span className="font-medium text-gray-700">{key}: </span>
            {typeof value === 'object' && value !== null ? (
              <div className="border-l-2 border-gray-200 pl-2 mt-1">
                {renderJsonData(value as JsonObject, depth + 1)}
              </div>
            ) : (
              <span className="text-gray-900">{String(value)}</span>
            )}
          </div>
        ))}
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading encounter details...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 text-xl mb-4">Error</div>
          <p className="text-gray-600 mb-4">{error}</p>
          <Link href="/manager">
            <Button>Back to Dashboard</Button>
          </Link>
        </div>
      </div>
    )
  }

  if (!encounter) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-gray-600 text-xl mb-4">Encounter not found</div>
          <Link href="/manager">
            <Button>Back to Dashboard</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <Link href="/manager">
                <Button variant="outline" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Encounter Details</h1>
                <p className="text-gray-600">Patient encounter overview</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className={`px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(encounter.status)}`}>
                {encounter.status}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Encounter Info */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Encounter Information</CardTitle>
            <CardDescription>
              Basic details about this patient encounter
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="flex items-center space-x-3">
                <User className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-500">Patient</p>
                  <p className="text-lg font-semibold text-gray-900">{encounter.patients.full_name}</p>
                </div>
              </div>
              
              {encounter.profiles && (
                <div className="flex items-center space-x-3">
                  <User className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-500">Doctor</p>
                    <p className="text-lg font-semibold text-gray-900">Dr. {encounter.profiles.full_name}</p>
                    <p className="text-sm text-gray-600">{encounter.profiles.email}</p>
                  </div>
                </div>
              )}

              <div className="flex items-center space-x-3">
                <Calendar className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-500">Date</p>
                  <p className="text-lg font-semibold text-gray-900">{formatDate(encounter.created_at)}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {[
                { id: 'transcript', label: 'Transcript', icon: FileText },
                { id: 'structured', label: 'Structured Notes', icon: ClipboardList },
                { id: 'analysis', label: 'Analysis', icon: Brain }
              ].map((tab) => {
                const Icon = tab.icon
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as TabType)}
                    className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                )
              })}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <div className="space-y-6">
          {/* Transcript Tab */}
          {activeTab === 'transcript' && (
            <Card>
              <CardHeader>
                <CardTitle>Audio Transcript</CardTitle>
                <CardDescription>
                  {transcript ? (
                    <>
                      Transcribed on {formatDate(transcript.created_at)} using {transcript.model_used}
                      {transcript.confidence_score && (
                        <span className="ml-2 text-sm text-gray-500">
                          (Confidence: {(transcript.confidence_score * 100).toFixed(1)}%)
                        </span>
                      )}
                    </>
                  ) : (
                    'No transcript available yet'
                  )}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {transcript ? (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="whitespace-pre-wrap text-gray-900">{transcript.content}</p>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    Transcript will appear here once processing is complete
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Structured Notes Tab */}
          {activeTab === 'structured' && (
            <Card>
              <CardHeader>
                <CardTitle>Structured Notes</CardTitle>
                <CardDescription>
                  {structuredNotes ? (
                    <>
                      Generated on {formatDate(structuredNotes.created_at)} using {structuredNotes.model_used}
                    </>
                  ) : (
                    'No structured notes available yet'
                  )}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {structuredNotes ? (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    {renderJsonData(structuredNotes.json_data)}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    Structured notes will appear here once processing is complete
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Analysis Tab */}
          {activeTab === 'analysis' && (
            <Card>
              <CardHeader>
                <CardTitle>AI Analysis</CardTitle>
                <CardDescription>
                  {analysis ? (
                    <>
                      Analyzed on {formatDate(analysis.created_at)} using {analysis.model_used}
                    </>
                  ) : (
                    'No analysis available yet'
                  )}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {analysis ? (
                  <div className="space-y-6">
                    {/* Summary */}
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Summary</h4>
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-gray-900">{analysis.summary}</p>
                      </div>
                    </div>

                    {/* Key Risks */}
                    {analysis.key_risks && analysis.key_risks.length > 0 && (
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">Key Risks</h4>
                        <div className="bg-red-50 p-4 rounded-lg">
                          <ul className="list-disc list-inside space-y-1">
                            {analysis.key_risks.map((risk, index) => (
                              <li key={index} className="text-red-800">{risk}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}

                    {/* Differential Diagnosis */}
                    {analysis.differential_diagnosis && analysis.differential_diagnosis.length > 0 && (
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">Differential Diagnosis</h4>
                        <div className="bg-blue-50 p-4 rounded-lg">
                          <ul className="list-disc list-inside space-y-1">
                            {analysis.differential_diagnosis.map((diagnosis, index) => (
                              <li key={index} className="text-blue-800">{diagnosis}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}

                    {/* Recommended Next Steps */}
                    {analysis.recommended_next_steps && analysis.recommended_next_steps.length > 0 && (
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">Recommended Next Steps</h4>
                        <div className="bg-green-50 p-4 rounded-lg">
                          <ul className="list-disc list-inside space-y-1">
                            {analysis.recommended_next_steps.map((step, index) => (
                              <li key={index} className="text-green-800">{step}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}

                    {/* Safety Flags */}
                    {analysis.safety_flags && analysis.safety_flags.length > 0 && (
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">Safety Flags</h4>
                        <div className="bg-orange-50 p-4 rounded-lg">
                          <ul className="list-disc list-inside space-y-1">
                            {analysis.safety_flags.map((flag, index) => (
                              <li key={index} className="text-orange-800">{flag}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    Analysis will appear here once processing is complete
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
