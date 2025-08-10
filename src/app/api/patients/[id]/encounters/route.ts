import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient, supabase } from '@/lib/supabase'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    // Get the current user using the regular client
    const authHeader = request.headers.get('authorization')
    if (!authHeader) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error: authError } = await supabase.auth.getUser(token)
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user profile using the regular client
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', user.id)
      .single()

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    // Use service role client for database operations (bypasses RLS)
    const supabaseAdmin = createServerSupabaseClient()
    
    // Verify patient access
    const { data: patient, error: patientError } = await supabaseAdmin
      .from('patients')
      .select('doctor_id')
      .eq('id', id)
      .single()

    if (patientError || !patient) {
      return NextResponse.json({ error: 'Patient not found' }, { status: 404 })
    }

    // Check access permissions
    if (profile.role === 'doctor' && patient.doctor_id !== profile.id) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    // Get encounters for this patient
    const { data: encounters, error: encountersError } = await supabaseAdmin
      .from('encounters')
      .select('id, status, created_at')
      .eq('patient_id', id)
      .order('created_at', { ascending: false })

    if (encountersError) {
      console.error('Error fetching encounters:', encountersError)
      return NextResponse.json({ error: 'Failed to fetch encounters' }, { status: 500 })
    }

    return NextResponse.json(encounters || [])
  } catch (error) {
    console.error('Error in patient encounters API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

