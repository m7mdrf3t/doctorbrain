'use client'

import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/contexts/auth-context'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { getStatusColor, formatDate } from '@/lib/utils'
import { Database } from '@/lib/supabase'
import Link from 'next/link'
import { Users, Mic, FileText, TrendingUp, Activity, UserCheck, LogOut } from 'lucide-react'

type Patient = Database['public']['Tables']['patients']['Row']
type Encounter = Database['public']['Tables']['encounters']['Row'] & {
  patients: Patient
}
type Profile = Database['public']['Tables']['profiles']['Row']

export default function ManagerDashboard() {
  const { profile, signOut } = useAuth()
  const [patients, setPatients] = useState<Patient[]>([])
  const [encounters, setEncounters] = useState<Encounter[]>([])
  const [doctors, setDoctors] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)

  const handleLogout = async () => {
    console.log('🔍 Manager Dashboard Debug - Logout button clicked')
    try {
      await signOut()
      console.log('✅ Manager Dashboard Debug - Logout successful')
    } catch (error) {
      console.error('❌ Manager Dashboard Debug - Logout error:', error)
      // Force redirect even if there's an error
      window.location.href = '/signin'
    }
  }

  const fetchData = useCallback(async () => {
    try {
      // Fetch all patients (managers can see all)
      const { data: patientsData } = await supabase
        .from('patients')
        .select('*')
        .order('created_at', { ascending: false })

      if (patientsData) {
        setPatients(patientsData)
      }

      // Fetch all encounters with patient data
      const { data: encountersData } = await supabase
        .from('encounters')
        .select(`
          *,
          patients (*)
        `)
        .order('created_at', { ascending: false })

      if (encountersData) {
        setEncounters(encountersData)
      }

      // Fetch all doctors
      const { data: doctorsData } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'doctor')
        .order('created_at', { ascending: false })

      if (doctorsData) {
        setDoctors(doctorsData)
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (profile) {
      fetchData()
    }
  }, [fetchData, profile])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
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
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Manager Dashboard</h1>
              <p className="text-gray-600">Practice Overview - {profile?.full_name}</p>
            </div>
            <div className="flex space-x-4">
              <Link href="/manager/analytics">
                <Button variant="outline">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Analytics
                </Button>
              </Link>
              <Link href="/manager/doctors">
                <Button variant="outline">
                  <UserCheck className="w-4 h-4 mr-2" />
                  Manage Doctors
                </Button>
              </Link>
              <Button variant="outline" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Users className="w-8 h-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Patients</p>
                  <p className="text-2xl font-bold text-gray-900">{patients.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <FileText className="w-8 h-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Encounters</p>
                  <p className="text-2xl font-bold text-gray-900">{encounters.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <UserCheck className="w-8 h-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Active Doctors</p>
                  <p className="text-2xl font-bold text-gray-900">{doctors.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Activity className="w-8 h-8 text-orange-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Recent Activity</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {encounters.filter(e => e.status === 'analyzed').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Recent Encounters</CardTitle>
              <CardDescription>
                Latest patient encounters across all doctors
              </CardDescription>
            </CardHeader>
            <CardContent>
              {encounters.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  No encounters yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {encounters.slice(0, 5).map((encounter) => (
                    <div
                      key={encounter.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                    >
                      <div>
                        <p className="font-medium">{encounter.patients.full_name}</p>
                        <p className="text-sm text-gray-600">
                          {formatDate(encounter.created_at)}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(encounter.status)}`}>
                          {encounter.status}
                        </span>
                        <Link href={`/manager/encounters/${encounter.id}`}>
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

          <Card>
            <CardHeader>
              <CardTitle>Active Doctors</CardTitle>
              <CardDescription>
                Doctors in the practice
              </CardDescription>
            </CardHeader>
            <CardContent>
              {doctors.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  No doctors registered yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {doctors.slice(0, 5).map((doctor) => (
                    <div
                      key={doctor.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                    >
                      <div>
                        <p className="font-medium">Dr. {doctor.full_name}</p>
                        <p className="text-sm text-gray-600">
                          {doctor.email}
                        </p>
                      </div>
                      <div className="text-sm text-gray-500">
                        Since {formatDate(doctor.created_at)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

