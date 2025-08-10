import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient, supabase } from '@/lib/supabase'
import { encounterSchema } from '@/lib/schemas'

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

    // Parse and validate request body
    const body = await request.json()
    const validatedData = encounterSchema.parse(body)

    // Use service role client for database operations (bypasses RLS)
    const supabaseAdmin = createServerSupabaseClient()
    
    // Create encounter
    const { data: encounter, error } = await supabaseAdmin
      .from('encounters')
      .insert({
        patient_id: validatedData.patientId,
        doctor_id: profile.id,
        status: 'uploaded',
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating encounter:', error)
      return NextResponse.json({ error: 'Failed to create encounter' }, { status: 500 })
    }

    return NextResponse.json({ encounterId: encounter.id })
  } catch (error) {
    console.error('Error in encounters API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

