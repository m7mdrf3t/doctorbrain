import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'
import { createClient } from '@supabase/supabase-js'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  
  try {
    // Get auth token first
    const authHeader = request.headers.get('authorization')
    if (!authHeader) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Create client with user token (respects RLS)
    const token = authHeader.replace('Bearer ', '')
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        global: {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      }
    )
    
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      console.error('Auth error:', authError)
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Verify encounter ownership - simplified query
    const { data: encounter, error: encounterError } = await supabase
      .from('encounters')
      .select(`
        id,
        profiles!inner (
          id,
          user_id
        )
      `)
      .eq('id', id)
      .eq('profiles.user_id', user.id)
      .single()

    if (encounterError || !encounter) {
      console.error('Encounter error:', encounterError)
      return NextResponse.json({ error: 'Encounter not found or access denied' }, { status: 404 })
    }

    // Generate filename with user folder for RLS
    const timestamp = Date.now()
    const fileName = `${user.id}/encounter_${id}_${timestamp}.webm`
    
    console.log('Attempting to create signed URL for:', fileName)

    // Create signed upload URL
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('audio')
      .createSignedUploadUrl(fileName, {
        upsert: true
      })

    if (uploadError) {
      console.error('Upload URL error:', uploadError)
      return NextResponse.json({ 
        error: 'Failed to create upload URL',
        details: uploadError.message 
      }, { status: 500 })
    }

    console.log('Upload URL created successfully:', uploadData.signedUrl)

    // Update encounter with storage path
    const { error: updateError } = await supabase
      .from('encounters')
      .update({ storage_path: fileName })
      .eq('id', id)

    if (updateError) {
      console.error('Update error:', updateError)
    }

    return NextResponse.json({
      uploadUrl: uploadData.signedUrl,
      path: fileName,
      token: uploadData.token
    })

  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ 
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}