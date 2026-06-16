'use client'
import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged, getRedirectResult, type User } from 'firebase/auth'
import { auth } from '@/lib/firebase/client'

type AuthContextValue = {
  user: User | null
  loading: boolean
  emailVerified: boolean
}

const AuthContext = createContext<AuthContextValue>({ user: null, loading: true, emailVerified: false })

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getRedirectResult(auth).catch(() => {
      // Redirect result errors (e.g. user closed the redirect, network issue) are non-fatal —
      // onAuthStateChanged will simply not fire a new user; no UI action needed here.
    })

    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u)
      setLoading(false)
    })
    return unsubscribe
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, emailVerified: user?.emailVerified ?? false }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
