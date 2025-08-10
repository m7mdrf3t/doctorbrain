'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { User, Session } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import { Database } from '@/lib/supabase'
import { ApiError } from '@/lib/types'

type Profile = Database['public']['Tables']['profiles']['Row']

interface AuthContextType {
  user: User | null
  profile: Profile | null
  session: Session | null
  loading: boolean
  signUp: (email: string, password: string, fullName: string, role: 'doctor' | 'manager', phone?: string) => Promise<{ error: ApiError | null }>
  signIn: (email: string, password: string) => Promise<{ error: ApiError | null }>
  signOut: () => Promise<void>
  updateProfile: (updates: Partial<Profile>) => Promise<{ error: ApiError | null }>
  getAccessToken: () => string | null
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      if (session?.user) {
        fetchProfile(session.user.id)
      }
      setLoading(false)
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('🔍 AuthContext Debug - Auth state change:', { 
        event, 
        hasSession: !!session, 
        hasUser: !!session?.user,
        userId: session?.user?.id 
      })
      
      setSession(session)
      setUser(session?.user ?? null)
      
      if (session?.user) {
        console.log('🔍 AuthContext Debug - Fetching profile for user:', session.user.id)
        await fetchProfile(session.user.id)
      } else {
        console.log('🔍 AuthContext Debug - No session, clearing profile')
        setProfile(null)
      }
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  const fetchProfile = async (userId: string) => {
    console.log('🔍 AuthContext Debug - Fetching profile for user:', userId)
    
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .single()

      console.log('🔍 AuthContext Debug - Profile fetch result:', { 
        hasData: !!data, 
        profileData: data,
        error 
      })

      if (error) {
        console.error('❌ AuthContext Debug - Error fetching profile:', error)
        return
      }

      console.log('✅ AuthContext Debug - Profile set successfully:', data)
      setProfile(data)
    } catch (error) {
      console.error('❌ AuthContext Debug - Error fetching profile:', error)
    }
  }

  const signUp = async (email: string, password: string, fullName: string, role: 'doctor' | 'manager', phone?: string) => {
    console.log('🔍 SignUp Debug - Starting signup process:', { email, fullName, role, phone })
    
    try {
      // First, try to create the user without the trigger
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            phone,
            role: role,
          },
        },
      })

      console.log('🔍 SignUp Debug - Auth response:', { data, error })

      if (error) {
        console.error('❌ SignUp Debug - Auth error:', error)
        
        // If the error is about database issues, try without user metadata
        if (error.message.includes('Database error')) {
          console.log('🔄 SignUp Debug - Trying without user metadata...')
          const { data: retryData, error: retryError } = await supabase.auth.signUp({
            email,
            password,
          })
          
          if (retryError) {
            console.error('❌ SignUp Debug - Retry also failed:', retryError)
            return { error: retryError }
          }
          
          if (retryData.user) {
            console.log('✅ SignUp Debug - User created without metadata, creating profile manually...')
            
            // Create profile manually
            const { error: profileError } = await supabase
              .from('profiles')
              .insert({
                user_id: retryData.user.id,
                email,
                full_name: fullName,
                phone,
                role: role,
              })

            if (profileError) {
              console.error('❌ SignUp Debug - Manual profile creation failed:', profileError)
              return { error: profileError }
            }
            
            console.log('✅ SignUp Debug - Manual profile creation successful')
            return { error: null }
          }
        }
        
        return { error }
      }

      if (data.user) {
        console.log('✅ SignUp Debug - User created successfully:', data.user.id)
        
        // Wait a moment for the trigger to process
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        // Try to fetch the profile to verify it was created
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('user_id', data.user.id)
          .single()

        console.log('🔍 SignUp Debug - Profile fetch result:', { profileData, profileError })

        if (profileError) {
          console.error('❌ SignUp Debug - Profile fetch error:', profileError)
          
          // Fallback: Try to create profile manually if trigger failed
          console.log('🔄 SignUp Debug - Attempting manual profile creation...')
          const { error: manualProfileError } = await supabase
            .from('profiles')
            .insert({
              user_id: data.user.id,
              email,
              full_name: fullName,
              phone,
              role: role,
            })

          if (manualProfileError) {
            console.error('❌ SignUp Debug - Manual profile creation failed:', manualProfileError)
            return { error: manualProfileError }
          } else {
            console.log('✅ SignUp Debug - Manual profile creation successful')
          }
        } else {
          console.log('✅ SignUp Debug - Profile created successfully:', profileData)
        }
      }

      return { error: null }
    } catch (catchError) {
      console.error('❌ SignUp Debug - Unexpected error:', catchError)
      return { error: catchError instanceof Error ? catchError : new Error('Unknown error') }
    }
  }

  const signIn = async (email: string, password: string) => {
    console.log('🔍 AuthContext Debug - Starting signIn:', { email })
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      console.log('🔍 AuthContext Debug - Supabase signin response:', { 
        hasData: !!data, 
        hasUser: !!data?.user, 
        hasSession: !!data?.session,
        error 
      })

      if (error) {
        console.error('❌ AuthContext Debug - Signin error:', error)
        return { error }
      }

      if (data?.user) {
        console.log('✅ AuthContext Debug - User signed in successfully:', data.user.id)
        // The auth state change listener will handle the rest
      }

      return { error }
    } catch (catchError) {
      console.error('❌ AuthContext Debug - Unexpected signin error:', catchError)
      return { error: catchError instanceof Error ? catchError : new Error('Unknown error') }
    }
  }

  const signOut = async () => {
    console.log('🔍 AuthContext Debug - Starting signOut...')
    
    try {
      const { error } = await supabase.auth.signOut()
      
      if (error) {
        console.error('❌ AuthContext Debug - SignOut error:', error)
        throw error
      }
      
      console.log('✅ AuthContext Debug - SignOut successful')
      
      // Manually clear the state to ensure immediate logout
      setUser(null)
      setProfile(null)
      setSession(null)
      
      // Force a page reload to ensure clean state
      window.location.href = '/signin'
      
    } catch (catchError) {
      console.error('❌ AuthContext Debug - Unexpected signOut error:', catchError)
      // Even if there's an error, clear the state and redirect
      setUser(null)
      setProfile(null)
      setSession(null)
      window.location.href = '/signin'
    }
  }

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!user) return { error: new Error('No user logged in') }

    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('user_id', user.id)

    if (!error) {
      setProfile(prev => prev ? { ...prev, ...updates } : null)
    }

    return { error }
  }

  const getAccessToken = () => {
    return session?.access_token || null
  }

  const value = {
    user,
    profile,
    session,
    loading,
    signUp,
    signIn,
    signOut,
    updateProfile,
    getAccessToken,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
