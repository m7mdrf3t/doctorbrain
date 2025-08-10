'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function DebugPage() {
  const [connectionStatus, setConnectionStatus] = useState<string>('Testing...')
  const [authStatus, setAuthStatus] = useState<string>('Testing...')
  const [sessionInfo, setSessionInfo] = useState<any>(null)
  const [error, setError] = useState<string>('')

  useEffect(() => {
    testConnection()
    testAuth()
  }, [])

  const testConnection = async () => {
    try {
      console.log('🔍 Debug - Testing Supabase connection...')
      
      // Test basic connection
      const { data, error } = await supabase
        .from('profiles')
        .select('count')
        .limit(1)

      if (error) {
        console.error('❌ Debug - Connection error:', error)
        setConnectionStatus(`Error: ${error.message}`)
        setError(error.message)
      } else {
        console.log('✅ Debug - Connection successful:', data)
        setConnectionStatus('Connected successfully')
      }
    } catch (err) {
      console.error('❌ Debug - Connection test failed:', err)
      setConnectionStatus(`Failed: ${err instanceof Error ? err.message : 'Unknown error'}`)
      setError(err instanceof Error ? err.message : 'Unknown error')
    }
  }

  const testAuth = async () => {
    try {
      console.log('🔍 Debug - Testing auth status...')
      
      const { data: { session }, error } = await supabase.auth.getSession()
      
      if (error) {
        console.error('❌ Debug - Auth error:', error)
        setAuthStatus(`Error: ${error.message}`)
      } else {
        console.log('✅ Debug - Auth status:', { hasSession: !!session, session })
        setAuthStatus(session ? 'Authenticated' : 'Not authenticated')
        setSessionInfo(session)
      }
    } catch (err) {
      console.error('❌ Debug - Auth test failed:', err)
      setAuthStatus(`Failed: ${err instanceof Error ? err.message : 'Unknown error'}`)
    }
  }

  const testSignIn = async () => {
    try {
      console.log('🔍 Debug - Testing sign in...')
      
      // This is just a test - you'll need to provide real credentials
      const { data, error } = await supabase.auth.signInWithPassword({
        email: 'test@example.com',
        password: 'wrongpassword'
      })
      
      console.log('🔍 Debug - Test signin result:', { data, error })
      
      if (error) {
        console.log('✅ Debug - Expected auth error (wrong credentials):', error.message)
      }
    } catch (err) {
      console.error('❌ Debug - Test signin failed:', err)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Debug Information</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Supabase Connection</CardTitle>
              <CardDescription>Test the connection to Supabase</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium">Status:</p>
                  <p className={`text-sm ${connectionStatus.includes('Error') ? 'text-red-600' : 'text-green-600'}`}>
                    {connectionStatus}
                  </p>
                </div>
                <Button onClick={testConnection} variant="outline">
                  Test Connection
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Authentication Status</CardTitle>
              <CardDescription>Check current auth state</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium">Status:</p>
                  <p className={`text-sm ${authStatus.includes('Error') ? 'text-red-600' : 'text-green-600'}`}>
                    {authStatus}
                  </p>
                </div>
                <Button onClick={testAuth} variant="outline">
                  Test Auth
                </Button>
                <Button onClick={testSignIn} variant="outline">
                  Test Sign In (Wrong Credentials)
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {sessionInfo && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Session Information</CardTitle>
              <CardDescription>Current session details</CardDescription>
            </CardHeader>
            <CardContent>
              <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto">
                {JSON.stringify(sessionInfo, null, 2)}
              </pre>
            </CardContent>
          </Card>
        )}

        {error && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Error Information</CardTitle>
              <CardDescription>Latest error details</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-red-50 p-4 rounded">
                <p className="text-red-800">{error}</p>
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Instructions</CardTitle>
            <CardDescription>How to debug the signin issue</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="font-medium">1. Check Console Logs</h4>
                <p className="text-sm text-gray-600">
                  Open browser developer tools (F12) and check the Console tab for debug messages when you try to sign in.
                </p>
              </div>
              <div>
                <h4 className="font-medium">2. Test Connection</h4>
                <p className="text-sm text-gray-600">
                  Click "Test Connection" to verify Supabase is reachable.
                </p>
              </div>
              <div>
                <h4 className="font-medium">3. Check Environment Variables</h4>
                <p className="text-sm text-gray-600">
                  Ensure your <code>.env.local</code> file has the correct Supabase URL and anon key.
                </p>
              </div>
              <div>
                <h4 className="font-medium">4. Try Signing In</h4>
                <p className="text-sm text-gray-600">
                  Go to the signin page and try to sign in with your credentials. Watch the console for debug messages.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
