import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'
import { transcribeAudio, analyzeMedicalContent } from '@/lib/gemini'

export async function POST(request: NextRequest) {
  try {
    const supabase = createServerSupabaseClient()
    
    console.log('🔍 Debug Process Latest - Starting manual processing test')

    // Get the latest encounter
    const { data: latestEncounter, error: encounterError } = await supabase
      .from('encounters')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (encounterError || !latestEncounter) {
      console.error('❌ Debug Process Latest - No encounters found:', encounterError)
      return NextResponse.json({ error: 'No encounters found' }, { status: 404 })
    }

    console.log('🔍 Debug Process Latest - Found encounter:', {
      id: latestEncounter.id,
      status: latestEncounter.status,
      storagePath: latestEncounter.storage_path,
      created_at: latestEncounter.created_at
    })

    if (!latestEncounter.storage_path) {
      console.error('❌ Debug Process Latest - No storage path found')
      return NextResponse.json({ error: 'No storage path found' }, { status: 400 })
    }

    // Get the audio file URL from Supabase storage
    const { data: audioUrl } = supabase.storage
      .from('audio')
      .getPublicUrl(latestEncounter.storage_path)

    console.log('🔍 Debug Process Latest - Audio URL:', audioUrl.publicUrl)

    // Test if the audio file is accessible
    try {
      const response = await fetch(audioUrl.publicUrl, { method: 'HEAD' })
      console.log('🔍 Debug Process Latest - Audio file accessibility:', {
        status: response.status,
        accessible: response.ok
      })

      if (!response.ok) {
        console.error('❌ Debug Process Latest - Audio file not accessible')
        return NextResponse.json({ 
          error: 'Audio file not accessible',
          status: response.status,
          url: audioUrl.publicUrl
        }, { status: 400 })
      }
    } catch (fetchError) {
      console.error('❌ Debug Process Latest - Audio file fetch error:', fetchError)
      return NextResponse.json({ 
        error: 'Audio file fetch error',
        details: fetchError instanceof Error ? fetchError.message : 'Unknown error'
      }, { status: 400 })
    }

    // Update encounter status to processing
    await supabase
      .from('encounters')
      .update({ status: 'transcribing' })
      .eq('id', latestEncounter.id)

    console.log('🔍 Debug Process Latest - Starting transcription...')

    // Transcribe the audio using Gemini AI
    const transcription = await transcribeAudio(audioUrl.publicUrl)
    
    console.log('✅ Debug Process Latest - Transcription completed:', {
      contentLength: transcription.content.length,
      contentPreview: transcription.content.substring(0, 100) + '...'
    })

    // Save the transcription
    const { error: transcriptError } = await supabase
      .from('transcripts')
      .insert({
        encounter_id: latestEncounter.id,
        content: transcription.content,
        confidence_score: transcription.confidence_score,
        language_code: transcription.language_code,
        model_used: transcription.model_used,
        created_at: transcription.created_at
      })

    if (transcriptError) {
      console.error('❌ Debug Process Latest - Failed to save transcription:', transcriptError)
      throw transcriptError
    }

    console.log('✅ Debug Process Latest - Transcription saved successfully')

    // Update encounter status to transcribed
    await supabase
      .from('encounters')
      .update({ status: 'transcribed' })
      .eq('id', latestEncounter.id)

    console.log('🔍 Debug Process Latest - Starting analysis...')

    // Analyze the medical content using Gemini AI
    const analysis = await analyzeMedicalContent(transcription.content)
    
    console.log('✅ Debug Process Latest - Analysis completed')

    // Save the analysis
    const { error: analysisError } = await supabase
      .from('analyses')
      .insert({
        encounter_id: latestEncounter.id,
        summary: analysis.summary,
        key_risks: analysis.key_risks,
        differential_diagnosis: analysis.differential_diagnosis,
        recommended_next_steps: analysis.recommended_next_steps,
        safety_flags: analysis.safety_flags,
        json_full: analysis.json_full,
        model_used: analysis.model_used,
        created_at: analysis.created_at
      })

    if (analysisError) {
      console.error('❌ Debug Process Latest - Failed to save analysis:', analysisError)
      throw analysisError
    }

    console.log('✅ Debug Process Latest - Analysis saved successfully')

    // Update encounter status to analyzed
    await supabase
      .from('encounters')
      .update({ status: 'analyzed' })
      .eq('id', latestEncounter.id)

    console.log('✅ Debug Process Latest - Processing completed successfully')

    return NextResponse.json({ 
      success: true,
      message: 'Processing completed successfully',
      encounterId: latestEncounter.id,
      transcription: transcription.content.substring(0, 100) + '...',
      analysis: analysis.summary
    })

  } catch (error) {
    console.error('❌ Debug Process Latest - Processing error:', error)
    return NextResponse.json({ 
      error: 'Processing failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
