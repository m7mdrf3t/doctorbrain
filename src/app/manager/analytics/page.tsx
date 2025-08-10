'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/auth-context'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Database } from '@/lib/supabase'
import Link from 'next/link'
import { ArrowLeft, TrendingUp, Users, FileText, Activity, LogOut } from 'lucide-react'

type Encounter = Database['public']['Tables']['encounters']['Row']
type Patient = Database['public']['Tables']['patients']['Row']

export default function AnalyticsPage() {
  const { profile, signOut } = useAuth()
  const [encounters, setEncounters] = useState<Encounter[]>([])
  const [patients, setPatients] = useState<Patient[]>([])
  const [loading, setLoading] = useState(true)

  const handleLogout = async () => {
    console.log('🔍 Manager Analytics Debug - Logout button clicked')
    try {
      await signOut()
      console.log('✅ Manager Analytics Debug - Logout successful')
    } catch (error) {
      console.error('❌ Manager Analytics Debug - Logout error:', error)
      // Force redirect even if there's an error
      window.location.href = '/signin'
    }
  }

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch all encounters
        const { data: encountersData } = await supabase
          .from('encounters')
          .select('*')
          .order('created_at', { ascending: false })

        if (encountersData) {
          setEncounters(encountersData)
        }

        // Fetch all patients
        const { data: patientsData } = await supabase
          .from('patients')
          .select('*')
          .order('created_at', { ascending: false })

        if (patientsData) {
          setPatients(patientsData)
        }
      } catch (error) {
        console.error('Error fetching analytics data:', error)
      } finally {
        setLoading(false)
      }
    }

    if (profile) {
      fetchData()
    }
  }, [profile])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading analytics...</p>
        </div>
      </div>
    )
  }

  // Calculate analytics
  const totalEncounters = encounters.length
  const totalPatients = patients.length
  const analyzedEncounters = encounters.filter(e => e.status === 'analyzed').length
  const pendingEncounters = encounters.filter(e => e.status === 'uploaded').length

  // Monthly trends (last 6 months)
  const now = new Date()
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 6, 1)
  
  const monthlyEncounters = encounters.filter(e => 
    new Date(e.created_at) >= sixMonthsAgo
  ).reduce((acc, encounter) => {
    const month = new Date(encounter.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short' })
    acc[month] = (acc[month] || 0) + 1
    return acc
  }, {} as Record<string, number>)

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
                <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
                <p className="text-gray-600">Practice performance insights</p>
              </div>
            </div>
            <div className="flex space-x-4">
              <Button variant="outline" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <FileText className="w-8 h-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Encounters</p>
                  <p className="text-2xl font-bold text-gray-900">{totalEncounters}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Users className="w-8 h-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Patients</p>
                  <p className="text-2xl font-bold text-gray-900">{totalPatients}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <TrendingUp className="w-8 h-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Analyzed</p>
                  <p className="text-2xl font-bold text-gray-900">{analyzedEncounters}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Activity className="w-8 h-8 text-orange-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Pending</p>
                  <p className="text-2xl font-bold text-gray-900">{pendingEncounters}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Monthly Trends */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Monthly Encounters (Last 6 Months)</CardTitle>
            <CardDescription>
              Track encounter volume over time
            </CardDescription>
          </CardHeader>
          <CardContent>
            {Object.keys(monthlyEncounters).length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                No encounter data available for the last 6 months.
              </p>
            ) : (
              <div className="space-y-4">
                {Object.entries(monthlyEncounters)
                  .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
                  .map(([month, count]) => (
                    <div key={month} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{month}</p>
                        <p className="text-sm text-gray-600">{count} encounters</p>
                      </div>
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ width: `${(count / Math.max(...Object.values(monthlyEncounters))) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Encounter Status Distribution</CardTitle>
            <CardDescription>
              Breakdown of encounters by processing status
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { status: 'uploaded', label: 'Uploaded', color: 'bg-yellow-100 text-yellow-800' },
                { status: 'transcribed', label: 'Transcribed', color: 'bg-blue-100 text-blue-800' },
                { status: 'parsed', label: 'Parsed', color: 'bg-purple-100 text-purple-800' },
                { status: 'analyzed', label: 'Analyzed', color: 'bg-green-100 text-green-800' },
              ].map(({ status, label, color }) => {
                const count = encounters.filter(e => e.status === status).length
                const percentage = totalEncounters > 0 ? ((count / totalEncounters) * 100).toFixed(1) : '0'
                
                return (
                  <div key={status} className="text-center p-4 border rounded-lg">
                    <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${color} mb-2`}>
                      {label}
                    </div>
                    <p className="text-2xl font-bold text-gray-900">{count}</p>
                    <p className="text-sm text-gray-600">{percentage}%</p>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

