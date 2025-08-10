import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    // Use service role client
    const supabaseAdmin = createServerSupabaseClient()
    
    // Get the current user for authentication
    const authHeader = request.headers.get('authorization')
    if (!authHeader) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token)
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user profile
    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('user_id', user.id)
      .single()

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    // Verify encounter ownership
    const { data: encounter, error: encounterError } = await supabaseAdmin
      .from('encounters')
      .select('*')
      .eq('id', id)
      .eq('doctor_id', profile.id)
      .single()

    if (encounterError || !encounter) {
      return NextResponse.json({ error: 'Encounter not found' }, { status: 404 })
    }

    // Get the audio blob from the request
    const formData = await request.formData()
    const audioFile = formData.get('audio') as File
    
    if (!audioFile) {
      return NextResponse.json({ error: 'No audio file provided' }, { status: 400 })
    }

    // Convert file to buffer
    const audioBuffer = Buffer.from(await audioFile.arrayBuffer())
    
    // Create uploads directory if it doesn't exist
    const uploadsDir = join(process.cwd(), 'public', 'uploads', 'audio')
    if (!existsSync(uploadsDir)) {
      await mkdir(uploadsDir, { recursive: true })
    }

    // Generate filename
    const timestamp = Date.now()
    const fileName = `encounter_${id}_${timestamp}.webm`
    const filePath = join(uploadsDir, fileName)

    // Save file to local storage
    await writeFile(filePath, audioBuffer)

    // Update encounter with local file path
    const localPath = `/uploads/audio/${fileName}`
    await supabaseAdmin
      .from('encounters')
      .update({ 
        storage_path: localPath,
        audio_url: localPath
      })
      .eq('id', id)

    // Start processing
    try {
      const processResponse = await fetch(`${request.nextUrl.origin}/api/encounters/${id}/process`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!processResponse.ok) {
        console.error('Failed to start processing')
      }
    } catch (processError) {
      console.error('Processing error:', processError)
    }

    return NextResponse.json({
      success: true,
      path: localPath,
      message: 'Audio uploaded successfully'
    })

  } catch (error) {
    console.error('Error in direct upload API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
