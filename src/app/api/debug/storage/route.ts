import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const supabase = createServerSupabaseClient()
    
    // List all files in the audio bucket
    const { data: files, error: filesError } = await supabase.storage
      .from('audio')
      .list('', {
        limit: 100,
        offset: 0,
        sortBy: { column: 'created_at', order: 'desc' }
      })

    if (filesError) {
      console.error('❌ Debug Storage - Error listing files:', filesError)
      return NextResponse.json({ error: filesError.message }, { status: 500 })
    }

    console.log('🔍 Debug Storage - Files in audio bucket:', {
      filesCount: files?.length || 0,
      files: files?.map(f => ({
        name: f.name,
        size: f.metadata?.size,
        mimeType: f.metadata?.mimetype,
        created_at: f.created_at
      }))
    })

    // Get the latest encounter to test URL generation
    const { data: latestEncounter, error: encounterError } = await supabase
      .from('encounters')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (encounterError) {
      console.error('❌ Debug Storage - Error fetching latest encounter:', encounterError)
    } else if (latestEncounter?.storage_path) {
      // Test URL generation for the latest encounter
      const { data: audioUrl } = supabase.storage
        .from('audio')
        .getPublicUrl(latestEncounter.storage_path)

      console.log('🔍 Debug Storage - Latest encounter audio URL:', {
        encounterId: latestEncounter.id,
        storagePath: latestEncounter.storage_path,
        publicUrl: audioUrl.publicUrl,
        status: latestEncounter.status
      })

      // Test if the URL is accessible
      try {
        const response = await fetch(audioUrl.publicUrl, { method: 'HEAD' })
        console.log('🔍 Debug Storage - Audio file accessibility test:', {
          url: audioUrl.publicUrl,
          status: response.status,
          accessible: response.ok
        })
      } catch (fetchError) {
        console.error('❌ Debug Storage - Audio file not accessible:', fetchError)
      }
    }

    return NextResponse.json({
      files: files || [],
      filesCount: files?.length || 0,
      latestEncounter: latestEncounter ? {
        id: latestEncounter.id,
        storagePath: latestEncounter.storage_path,
        status: latestEncounter.status,
        created_at: latestEncounter.created_at
      } : null
    })

  } catch (error) {
    console.error('❌ Debug Storage - Unexpected error:', error)
    return NextResponse.json({ 
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
