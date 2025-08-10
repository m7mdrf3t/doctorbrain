import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'
import { transcribeAudio, analyzeMedicalContent } from '@/lib/gemini'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    // Use service role client that bypasses RLS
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

    // Verify encounter ownership
    const { data: encounter, error: encounterError } = await supabase
      .from('encounters')
      .select('*')
      .eq('id', id)
      .eq('doctor_id', profile.id)
      .single()

    if (encounterError || !encounter) {
      return NextResponse.json({ error: 'Encounter not found' }, { status: 404 })
    }

    if (!encounter.storage_path) {
      return NextResponse.json({ error: 'No audio file uploaded' }, { status: 400 })
    }

    // Update encounter status to processing
    await supabase
      .from('encounters')
      .update({ status: 'transcribing' })
      .eq('id', id)

    try {
      // Get the audio file URL from Supabase storage
      const { data: audioUrl } = supabase.storage
        .from('audio')
        .getPublicUrl(encounter.storage_path)

      console.log('🔍 Process Debug - Audio URL:', audioUrl.publicUrl)

      // Transcribe the audio using Gemini AI
      const transcription = await transcribeAudio(audioUrl.publicUrl)
      
      console.log('✅ Process Debug - Transcription completed')

      // Save the transcription
      const { error: transcriptError } = await supabase
        .from('transcripts')
        .insert({
          encounter_id: id,
          content: transcription.content,
          confidence_score: transcription.confidence_score,
          language_code: transcription.language_code,
          model_used: transcription.model_used,
          created_at: transcription.created_at
        })

      if (transcriptError) {
        console.error('❌ Process Debug - Failed to save transcription:', transcriptError)
        throw transcriptError
      }

      // Update encounter status to transcribed
      await supabase
        .from('encounters')
        .update({ status: 'transcribed' })
        .eq('id', id)

      // Analyze the medical content using Gemini AI
      const analysis = await analyzeMedicalContent(transcription.content)
      
      console.log('✅ Process Debug - Analysis completed')

      // Save the analysis
      const { error: analysisError } = await supabase
        .from('analyses')
        .insert({
          encounter_id: id,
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
        console.error('❌ Process Debug - Failed to save analysis:', analysisError)
        throw analysisError
      }

      // Update encounter status to analyzed
      await supabase
        .from('encounters')
        .update({ status: 'analyzed' })
        .eq('id', id)

      // Create notification for the doctor
      await supabase
        .from('notifications')
        .insert({
          user_id: profile.id,
          encounter_id: id,
          title: 'Processing Complete',
          message: 'Your audio recording has been transcribed and analyzed successfully.',
          type: 'success'
        })

      console.log('✅ Process Debug - Processing completed successfully')

      return NextResponse.json({ 
        message: 'Processing completed successfully',
        transcription: transcription.content.substring(0, 100) + '...',
        analysis: analysis.summary
      })

    } catch (processingError) {
      console.error('❌ Process Debug - Processing error:', processingError)
      
      // Update encounter status to error
      await supabase
        .from('encounters')
        .update({ status: 'error' })
        .eq('id', id)

      // Create error notification
      await supabase
        .from('notifications')
        .insert({
          user_id: profile.id,
          encounter_id: id,
          title: 'Processing Failed',
          message: 'There was an error processing your audio recording.',
          type: 'error'
        })

      return NextResponse.json({ 
        error: 'Processing failed', 
        details: processingError instanceof Error ? processingError.message : 'Unknown error'
      }, { status: 500 })
    }
  } catch (error) {
    console.error('Error in process API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
