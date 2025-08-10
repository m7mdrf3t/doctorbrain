'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, FileText, Brain, ClipboardList, RefreshCw } from 'lucide-react'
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

export default function EncounterDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { profile, getAccessToken } = useAuth()
  const [activeTab, setActiveTab] = useState<TabType>('transcript')
  const [encounter, setEncounter] = useState<Encounter | null>(null)
  const [transcript, setTranscript] = useState<Transcript | null>(null)
  const [structuredNotes, setStructuredNotes] = useState<StructuredNotes | null>(null)
  const [analysis, setAnalysis] = useState<Analysis | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')

  const encounterId = params.id as string

  const fetchEncounterData = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true)
      }
      
      console.log('🔍 Encounter Details Debug - Fetching data for encounter:', encounterId)
      
      const response = await fetch(`/api/encounters/${encounterId}`, {
        headers: {
          'Authorization': `Bearer ${getAccessToken()}`
        }
      })

      if (!response.ok) {
        throw new Error('Failed to fetch encounter data')
      }

      const data = await response.json()
      console.log('🔍 Encounter Details Debug - API response:', {
        hasEncounter: !!data.encounter,
        hasTranscript: !!data.transcript,
        hasStructuredNotes: !!data.structuredNotes,
        hasAnalysis: !!data.analysis,
        encounterStatus: data.encounter?.status,
        transcriptContent: data.transcript?.content?.substring(0, 100) + '...'
      })
      
      setEncounter(data.encounter)
      setTranscript(data.transcript)
      setStructuredNotes(data.structuredNotes)
      setAnalysis(data.analysis)
    } catch (err) {
      console.error('❌ Encounter Details Debug - Error fetching data:', err)
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const handleRefresh = () => {
    fetchEncounterData(true)
  }

  useEffect(() => {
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading encounter...</p>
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

  if (!encounter) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Encounter not found</p>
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

        {/* Encounter Info */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-2xl">Encounter Details</CardTitle>
                <CardDescription>
                  Patient: {encounter.patients.full_name}
                  {encounter.patients.date_of_birth && ` (${encounter.patients.date_of_birth})`}
                </CardDescription>
              </div>
              <div className="text-right">
                <div className="flex items-center space-x-2 mb-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={handleRefresh}
                    disabled={refreshing}
                  >
                    <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                    {refreshing ? 'Refreshing...' : 'Refresh'}
                  </Button>
                  <span className={`px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(encounter.status)}`}>
                    {encounter.status}
                  </span>
                </div>
                <p className="text-sm text-gray-600">
                  {formatDate(encounter.created_at)}
                </p>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Tabs */}
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('transcript')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'transcript'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <FileText className="w-4 h-4 inline mr-2" />
                Transcript
              </button>
              <button
                onClick={() => setActiveTab('structured')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'structured'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <ClipboardList className="w-4 h-4 inline mr-2" />
                Structured Notes
              </button>
              <button
                onClick={() => setActiveTab('analysis')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'analysis'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Brain className="w-4 h-4 inline mr-2" />
                Analysis
              </button>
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
                  AI-generated transcript from the audio recording
                </CardDescription>
              </CardHeader>
              <CardContent>
                {transcript ? (
                  <div className="space-y-4">
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-gray-900 whitespace-pre-wrap">{transcript.content}</p>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">Confidence:</span> {(transcript.confidence_score * 100).toFixed(1)}%
                      </div>
                      <div>
                        <span className="font-medium">Language:</span> {transcript.language_code}
                      </div>
                      <div>
                        <span className="font-medium">Model:</span> {transcript.model_used}
                      </div>
                      <div>
                        <span className="font-medium">Created:</span> {formatDate(transcript.created_at)}
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">
                    Transcript not available yet. Processing may still be in progress.
                  </p>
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
                  Parsed medical information in structured format
                </CardDescription>
              </CardHeader>
              <CardContent>
                {structuredNotes ? (
                  <div className="space-y-4">
                    <pre className="bg-gray-50 p-4 rounded-lg overflow-auto text-sm">
                      {JSON.stringify(structuredNotes.json_data, null, 2)}
                    </pre>
                    <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">Model:</span> {structuredNotes.model_used}
                      </div>
                      <div>
                        <span className="font-medium">Created:</span> {formatDate(structuredNotes.created_at)}
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">
                    Structured notes not available yet. Processing may still be in progress.
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          {/* Analysis Tab */}
          {activeTab === 'analysis' && (
            <Card>
              <CardHeader>
                <CardTitle>Medical Analysis</CardTitle>
                <CardDescription>
                  AI-powered clinical analysis and recommendations
                </CardDescription>
              </CardHeader>
              <CardContent>
                {analysis ? (
                  <div className="space-y-6">
                    {/* Disclaimer */}
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                      <p className="text-yellow-800 text-sm font-medium">
                        ⚠️ Medical Disclaimer
                      </p>
                      <p className="text-yellow-700 text-sm mt-1">
                        This analysis is for assistive purposes only and does not constitute medical advice. 
                        Always exercise clinical judgment and consult with qualified healthcare professionals.
                      </p>
                    </div>

                    {/* Summary */}
                    <div>
                      <h3 className="text-lg font-medium mb-2">Summary</h3>
                      <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">
                        {analysis.summary}
                      </p>
                    </div>

                    {/* Key Risks */}
                    <div>
                      <h3 className="text-lg font-medium mb-2">Key Risks</h3>
                      <ul className="list-disc list-inside space-y-1 text-gray-700">
                        {analysis.key_risks.map((risk, index) => (
                          <li key={index}>{risk}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Differential Diagnosis */}
                    <div>
                      <h3 className="text-lg font-medium mb-2">Differential Diagnosis</h3>
                      <ul className="list-disc list-inside space-y-1 text-gray-700">
                        {analysis.differential_diagnosis.map((diagnosis, index) => (
                          <li key={index}>{diagnosis}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Recommended Next Steps */}
                    <div>
                      <h3 className="text-lg font-medium mb-2">Recommended Next Steps</h3>
                      <ul className="list-disc list-inside space-y-1 text-gray-700">
                        {analysis.recommended_next_steps.map((step, index) => (
                          <li key={index}>{step}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Safety Flags */}
                    <div>
                      <h3 className="text-lg font-medium mb-2">Safety Flags</h3>
                      <ul className="list-disc list-inside space-y-1 text-gray-700">
                        {analysis.safety_flags.map((flag, index) => (
                          <li key={index}>{flag}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Metadata */}
                    <div className="border-t pt-4">
                      <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                        <div>
                          <span className="font-medium">Model:</span> {analysis.model_used}
                        </div>
                        <div>
                          <span className="font-medium">Created:</span> {formatDate(analysis.created_at)}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">
                    Analysis not available yet. Processing may still be in progress.
                  </p>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

