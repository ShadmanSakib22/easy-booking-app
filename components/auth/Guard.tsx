'use client'
import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { doc, getDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase/client'
import { useAuth } from '@/components/auth/AuthProvider'
import { Skeleton } from '@/components/ui/skeleton'

function buildSignInRedirect(pathname: string): string {
  // Only relative, same-origin paths are honored — prevents open-redirect via
  // a crafted `redirect` value that points to an external host (T-03-10).
  const safePath = pathname.startsWith('/') && !pathname.startsWith('//') ? pathname : '/'
  return `/sign-in?redirect=${encodeURIComponent(safePath)}`
}

export function Guard({
  children,
  requireVerified = false,
}: {
  children: React.ReactNode
  requireVerified?: boolean
}) {
  const { user, loading, emailVerified } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const isOnboardingPath = pathname === '/onboarding/username'
  const [checkingUsername, setCheckingUsername] = useState(true)
  const [hasUsername, setHasUsername] = useState(false)

  useEffect(() => {
    if (loading) return

    if (!user) {
      router.replace(buildSignInRedirect(pathname))
      return
    }

    if (requireVerified && !emailVerified) {
      router.replace('/verify-email')
      return
    }

    let cancelled = false
    getDoc(doc(db, 'users', user.uid)).then((snap) => {
      if (cancelled) return
      const username = snap.data()?.username
      // The onboarding page itself is exempt from the redirect it would
      // otherwise trigger — without this, a missing username creates an
      // infinite self-redirect loop on /onboarding/username.
      if (!username && !isOnboardingPath) {
        router.replace('/onboarding/username')
      } else {
        setHasUsername(true)
      }
      setCheckingUsername(false)
    })

    return () => {
      cancelled = true
    }
  }, [loading, user, emailVerified, requireVerified, pathname, router, isOnboardingPath])

  if (loading || checkingUsername || !user || !hasUsername) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 p-8">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-64" />
        <Skeleton className="h-4 w-56" />
      </div>
    )
  }

  return <>{children}</>
}
