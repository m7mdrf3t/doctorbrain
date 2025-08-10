import { NextRequest, NextResponse } from 'next/server'
import { transcribeAudio, analyzeMedicalContent } from '@/lib/gemini'

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Debug Gemini - Testing Gemini AI functionality')

    // Test with a simple text analysis first
    const testTranscription = "Patient reports chest pain and shortness of breath for the past 2 days. Pain is sharp and radiates to the left arm. Patient has a history of hypertension and diabetes."

    console.log('🔍 Debug Gemini - Testing medical analysis with sample text')
    
    const analysis = await analyzeMedicalContent(testTranscription)
    
    console.log('✅ Debug Gemini - Analysis test successful:', {
      summary: analysis.summary,
      keyRisks: analysis.key_risks,
      differentialDiagnosis: analysis.differential_diagnosis,
      recommendedNextSteps: analysis.recommended_next_steps,
      safetyFlags: analysis.safety_flags
    })

    return NextResponse.json({
      success: true,
      message: 'Gemini AI test successful',
      testAnalysis: analysis,
      note: 'Audio transcription test would require an actual audio file URL'
    })

  } catch (error) {
    console.error('❌ Debug Gemini - Test failed:', error)
    return NextResponse.json({ 
      success: false,
      error: 'Gemini AI test failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
