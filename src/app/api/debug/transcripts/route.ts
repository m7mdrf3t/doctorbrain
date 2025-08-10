import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const supabase = createServerSupabaseClient()
    
    // Get all transcripts
    const { data: transcripts, error: transcriptsError } = await supabase
      .from('transcripts')
      .select('*')
      .order('created_at', { ascending: false })

    if (transcriptsError) {
      console.error('❌ Debug Transcripts - Error fetching transcripts:', transcriptsError)
      return NextResponse.json({ error: transcriptsError.message }, { status: 500 })
    }

    // Get all encounters
    const { data: encounters, error: encountersError } = await supabase
      .from('encounters')
      .select('*')
      .order('created_at', { ascending: false })

    if (encountersError) {
      console.error('❌ Debug Transcripts - Error fetching encounters:', encountersError)
      return NextResponse.json({ error: encountersError.message }, { status: 500 })
    }

    // Get all analyses
    const { data: analyses, error: analysesError } = await supabase
      .from('analyses')
      .select('*')
      .order('created_at', { ascending: false })

    if (analysesError) {
      console.error('❌ Debug Transcripts - Error fetching analyses:', analysesError)
      return NextResponse.json({ error: analysesError.message }, { status: 500 })
    }

    console.log('🔍 Debug Transcripts - Database state:', {
      transcriptsCount: transcripts?.length || 0,
      encountersCount: encounters?.length || 0,
      analysesCount: analyses?.length || 0,
      latestTranscript: transcripts?.[0] ? {
        id: transcripts[0].id,
        encounter_id: transcripts[0].encounter_id,
        contentPreview: transcripts[0].content?.substring(0, 100) + '...',
        created_at: transcripts[0].created_at
      } : null,
      latestEncounter: encounters?.[0] ? {
        id: encounters[0].id,
        status: encounters[0].status,
        created_at: encounters[0].created_at
      } : null
    })

    return NextResponse.json({
      transcripts: transcripts || [],
      encounters: encounters || [],
      analyses: analyses || [],
      summary: {
        transcriptsCount: transcripts?.length || 0,
        encountersCount: encounters?.length || 0,
        analysesCount: analyses?.length || 0
      }
    })

  } catch (error) {
    console.error('❌ Debug Transcripts - Unexpected error:', error)
    return NextResponse.json({ 
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
