import {
  GoogleGenAI,
  createUserContent,
  createPartFromUri,
} from "@google/genai";

const GEMINI_API_KEY = "AIzaSyDOoqw621StG1hbXyumN3510qVJWLctxy8";

const ai = new GoogleGenAI({
  apiKey: GEMINI_API_KEY,
});

export interface TranscriptionResult {
  content: string;
  confidence_score: number;
  language_code: string;
  model_used: string;
  created_at: string;
}

export async function transcribeAudio(audioUrl: string): Promise<TranscriptionResult> {
  try {
    console.log('🔍 Gemini Debug - Starting audio transcription:', audioUrl);

    // Download the audio file from the URL
    const fetchResponse = await fetch(audioUrl);
    if (!fetchResponse.ok) {
      throw new Error(`Failed to fetch audio file: ${fetchResponse.statusText}`);
    }
    
    const audioBuffer = await fetchResponse.arrayBuffer();
    const audioBlob = new Blob([audioBuffer], { type: 'audio/webm' });

    // Upload the audio file to Gemini
    const myfile = await ai.files.upload({
      file: audioBlob,
      config: { mimeType: "audio/webm" },
    });

    if (!myfile.uri) {
      throw new Error('Failed to upload file to Gemini');
    }

    console.log('🔍 Gemini Debug - File uploaded successfully:', myfile.uri);

    // Generate transcription using Gemini
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: createUserContent([
        createPartFromUri(myfile.uri, myfile.mimeType || "audio/webm"),
        "Please transcribe this medical consultation audio. Provide only the transcription text without any additional commentary or formatting.",
      ]),
    });

    const transcription = response.text;
    if (!transcription) {
      throw new Error('No transcription received from Gemini');
    }
    
    console.log('✅ Gemini Debug - Transcription successful:', transcription.substring(0, 100) + '...');

    return {
      content: transcription,
      confidence_score: 0.95, // Gemini doesn't provide confidence scores, so we use a default high value
      language_code: 'en-US',
      model_used: 'gemini-2.5-flash',
      created_at: new Date().toISOString(),
    };

  } catch (error) {
    console.error('❌ Gemini Debug - Transcription error:', error);
    throw new Error(`Transcription failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function analyzeMedicalContent(transcription: string): Promise<any> {
  try {
    console.log('🔍 Gemini Debug - Starting medical analysis');

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: createUserContent([
        `Please analyze this medical consultation transcript and provide a structured response in JSON format with the following fields:
        - summary: A brief summary of the consultation
        - key_risks: Array of potential medical risks identified
        - differential_diagnosis: Array of possible diagnoses
        - recommended_next_steps: Array of recommended medical actions
        - safety_flags: Array of any safety concerns
        
        Transcript: ${transcription}`,
      ]),
    });

    const analysisText = response.text;
    if (!analysisText) {
      throw new Error('No analysis received from Gemini');
    }
    
    console.log('✅ Gemini Debug - Analysis successful');

    // Try to parse the JSON response
    try {
      const analysis = JSON.parse(analysisText);
      return {
        summary: analysis.summary || '',
        key_risks: analysis.key_risks || [],
        differential_diagnosis: analysis.differential_diagnosis || [],
        recommended_next_steps: analysis.recommended_next_steps || [],
        safety_flags: analysis.safety_flags || [],
        json_full: analysis,
        model_used: 'gemini-2.5-flash',
        created_at: new Date().toISOString(),
      };
    } catch (parseError) {
      console.warn('⚠️ Gemini Debug - Failed to parse JSON, using fallback');
      // Fallback if JSON parsing fails
      return {
        summary: analysisText,
        key_risks: [],
        differential_diagnosis: [],
        recommended_next_steps: [],
        safety_flags: [],
        json_full: { raw_response: analysisText },
        model_used: 'gemini-2.5-flash',
        created_at: new Date().toISOString(),
      };
    }

  } catch (error) {
    console.error('❌ Gemini Debug - Analysis error:', error);
    throw new Error(`Analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
