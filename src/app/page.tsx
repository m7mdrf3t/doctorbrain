'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'

export default function HomePage() {
  const { user, profile, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    console.log('🔍 MainPage Debug - Auth state:', { 
      loading, 
      hasUser: !!user, 
      hasProfile: !!profile,
      userRole: profile?.role 
    })
    
    if (!loading) {
      if (!user) {
        console.log('🔍 MainPage Debug - No user, redirecting to signin')
        router.push('/signin')
      } else if (profile) {
        console.log('🔍 MainPage Debug - User and profile found, redirecting based on role:', profile.role)
        // Redirect based on role
        switch (profile.role) {
          case 'admin':
            router.push('/admin')
            break
          case 'doctor':
            router.push('/doctor')
            break
          case 'manager':
            router.push('/manager')
            break
          default:
            router.push('/doctor') // Default to doctor dashboard
        }
      } else {
        console.log('🔍 MainPage Debug - User exists but no profile yet, waiting...')
      }
    } else {
      console.log('🔍 MainPage Debug - Still loading...')
    }
  }, [user, profile, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  return null
}
