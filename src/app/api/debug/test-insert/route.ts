import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const supabase = createServerSupabaseClient()
    
    console.log('🔍 Debug Test Insert - Testing direct database insert')

    // Get the latest encounter
    const { data: latestEncounter, error: encounterError } = await supabase
      .from('encounters')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (encounterError || !latestEncounter) {
      console.error('❌ Debug Test Insert - No encounters found:', encounterError)
      return NextResponse.json({ error: 'No encounters found' }, { status: 404 })
    }

    console.log('🔍 Debug Test Insert - Found encounter:', {
      id: latestEncounter.id,
      status: latestEncounter.status
    })

    // Test inserting a transcript
    const testTranscript = {
      encounter_id: latestEncounter.id,
      content: 'This is a test transcript for debugging purposes.',
      confidence_score: 0.95,
      language_code: 'en-US',
      model_used: 'test-model',
      created_at: new Date().toISOString()
    }

    console.log('🔍 Debug Test Insert - Attempting to insert transcript:', testTranscript)

    const { data: insertedTranscript, error: insertError } = await supabase
      .from('transcripts')
      .insert(testTranscript)
      .select()
      .single()

    if (insertError) {
      console.error('❌ Debug Test Insert - Insert error:', insertError)
      return NextResponse.json({ 
        error: 'Insert failed',
        details: insertError.message,
        code: insertError.code
      }, { status: 500 })
    }

    console.log('✅ Debug Test Insert - Insert successful:', insertedTranscript)

    // Test inserting an analysis
    const testAnalysis = {
      encounter_id: latestEncounter.id,
      summary: 'This is a test analysis for debugging purposes.',
      key_risks: ['Test risk 1', 'Test risk 2'],
      differential_diagnosis: ['Test diagnosis 1', 'Test diagnosis 2'],
      recommended_next_steps: ['Test step 1', 'Test step 2'],
      safety_flags: ['Test flag 1'],
      json_full: { test: 'data' },
      model_used: 'test-model',
      created_at: new Date().toISOString()
    }

    console.log('🔍 Debug Test Insert - Attempting to insert analysis:', testAnalysis)

    const { data: insertedAnalysis, error: analysisInsertError } = await supabase
      .from('analyses')
      .insert(testAnalysis)
      .select()
      .single()

    if (analysisInsertError) {
      console.error('❌ Debug Test Insert - Analysis insert error:', analysisInsertError)
      return NextResponse.json({ 
        error: 'Analysis insert failed',
        details: analysisInsertError.message,
        code: analysisInsertError.code,
        transcriptInserted: true
      }, { status: 500 })
    }

    console.log('✅ Debug Test Insert - Analysis insert successful:', insertedAnalysis)

    // Verify the inserts by fetching them back
    const { data: fetchedTranscript, error: fetchTranscriptError } = await supabase
      .from('transcripts')
      .select('*')
      .eq('encounter_id', latestEncounter.id)
      .maybeSingle()

    const { data: fetchedAnalysis, error: fetchAnalysisError } = await supabase
      .from('analyses')
      .select('*')
      .eq('encounter_id', latestEncounter.id)
      .maybeSingle()

    console.log('🔍 Debug Test Insert - Verification results:', {
      transcriptFetched: !!fetchedTranscript,
      transcriptFetchError: fetchTranscriptError?.message,
      analysisFetched: !!fetchedAnalysis,
      analysisFetchError: fetchAnalysisError?.message
    })

    return NextResponse.json({ 
      success: true,
      message: 'Test inserts completed successfully',
      transcript: insertedTranscript,
      analysis: insertedAnalysis,
      verification: {
        transcriptFetched: !!fetchedTranscript,
        analysisFetched: !!fetchedAnalysis
      }
    })

  } catch (error) {
    console.error('❌ Debug Test Insert - Unexpected error:', error)
    return NextResponse.json({ 
      error: 'Unexpected error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
