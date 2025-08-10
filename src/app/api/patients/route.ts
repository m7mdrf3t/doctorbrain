import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient, supabase } from '@/lib/supabase'
import { createClient } from '@supabase/supabase-js'
import { patientSchema } from '@/lib/schemas'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export async function POST(request: NextRequest) {
  try {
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

    // Only doctors can create patients
    if (profile.role !== 'doctor') {
      return NextResponse.json({ error: 'Only doctors can create patients' }, { status: 403 })
    }

    // Parse and validate request body
    const body = await request.json()
    const validatedData = patientSchema.parse(body)

    // Try service role client first
    const supabaseAdmin = createServerSupabaseClient()
    
    // Create patient
    console.log('Creating patient with data:', {
      doctor_id: profile.id,
      full_name: validatedData.full_name,
      profile_role: profile.role
    })
    
    const { data: patient, error } = await supabaseAdmin
      .from('patients')
      .insert({
        doctor_id: profile.id,
        full_name: validatedData.full_name,
        date_of_birth: validatedData.date_of_birth || null,
        gender: validatedData.gender || null,
        phone: validatedData.phone || null,
        email: validatedData.email || null,
        address: validatedData.address || null,
        medical_history: validatedData.medical_history || null,
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating patient:', error)
      console.error('Error details:', {
        code: error.code,
        message: error.message,
        details: error.details,
        hint: error.hint
      })
      return NextResponse.json({ error: 'Failed to create patient' }, { status: 500 })
    }

    return NextResponse.json({ patient })
  } catch (error) {
    console.error('Error in patients API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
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

    // Try service role client first
    const supabaseAdmin = createServerSupabaseClient()
    
    // Get patients based on role
    let query = supabaseAdmin.from('patients').select('*')
    
    if (profile.role === 'doctor') {
      // Doctors see only their patients
      query = query.eq('doctor_id', profile.id)
    } else if (profile.role === 'manager') {
      // Managers see all patients
      query = query
    } else if (profile.role === 'admin') {
      // Admins see all patients
      query = query
    }

    const { data: patients, error } = await query.order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching patients:', error)
      return NextResponse.json({ error: 'Failed to fetch patients' }, { status: 500 })
    }

    return NextResponse.json({ patients })
  } catch (error) {
    console.error('Error in patients API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

