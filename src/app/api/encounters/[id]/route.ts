import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const supabase = createServerSupabaseClient()
    
    // Get the current user
    const authHeader = request.headers.get('authorization')
    if (!authHeader) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error: authError } = await supabase.auth.getUser(token)
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', user.id)
      .single()

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    // Get encounter with patient data and doctor info for managers
    const { data: encounter, error: encounterError } = await supabase
      .from('encounters')
      .select(`
        *,
        patients (*),
        profiles!encounters_doctor_id_fkey (
          full_name,
          email
        )
      `)
      .eq('id', id)
      .single()

    if (encounterError || !encounter) {
      return NextResponse.json({ error: 'Encounter not found' }, { status: 404 })
    }

    // Check access permissions
    const canAccess = profile.role === 'admin' || 
                     profile.role === 'manager' || 
                     encounter.doctor_id === profile.id

    if (!canAccess) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    // Get transcript - use maybeSingle() instead of single() to handle no results gracefully
    const { data: transcript, error: transcriptError } = await supabase
      .from('transcripts')
      .select('*')
      .eq('encounter_id', id)
      .maybeSingle()

    console.log('🔍 Encounter API Debug - Transcript query:', {
      encounterId: id,
      hasTranscript: !!transcript,
      transcriptError: transcriptError?.message,
      transcriptContent: transcript?.content?.substring(0, 100) + '...',
      transcriptData: transcript
    })

    // If no transcript found, let's check if there are any transcripts at all
    if (!transcript && !transcriptError) {
      const { data: allTranscripts, error: allTranscriptsError } = await supabase
        .from('transcripts')
        .select('*')
        .limit(5)

      console.log('🔍 Encounter API Debug - All transcripts check:', {
        allTranscriptsCount: allTranscripts?.length || 0,
        allTranscriptsError: allTranscriptsError?.message,
        allTranscripts: allTranscripts?.map(t => ({
          id: t.id,
          encounter_id: t.encounter_id,
          contentPreview: t.content?.substring(0, 50) + '...'
        }))
      })
    }

    // Get structured notes - use maybeSingle() instead of single() to handle no results gracefully
    const { data: structuredNotes, error: structuredNotesError } = await supabase
      .from('structured_notes')
      .select('*')
      .eq('encounter_id', id)
      .maybeSingle()

    console.log('🔍 Encounter API Debug - Structured notes query:', {
      hasStructuredNotes: !!structuredNotes,
      structuredNotesError: structuredNotesError?.message
    })

    // Get analysis - use maybeSingle() instead of single() to handle no results gracefully
    const { data: analysis, error: analysisError } = await supabase
      .from('analyses')
      .select('*')
      .eq('encounter_id', id)
      .maybeSingle()

    console.log('🔍 Encounter API Debug - Analysis query:', {
      hasAnalysis: !!analysis,
      analysisError: analysisError?.message
    })

    return NextResponse.json({
      encounter,
      transcript,
      structuredNotes,
      analysis,
    })
  } catch (error) {
    console.error('Error in encounter details API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
