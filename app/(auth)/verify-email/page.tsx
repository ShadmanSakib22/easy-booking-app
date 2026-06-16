'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { sendEmailVerification } from 'firebase/auth'
import { MailCheck } from 'lucide-react'
import { auth } from '@/lib/firebase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

const POLL_INTERVAL_MS = 3000
const RESEND_COOLDOWN_S = 60

export default function VerifyEmailPage() {
  const router = useRouter()
  const [cooldown, setCooldown] = useState(0)
  const [sending, setSending] = useState(false)
  const email = auth.currentUser?.email ?? ''

  useEffect(() => {
    if (!auth.currentUser) {
      router.replace('/sign-in')
      return
    }
    const interval = setInterval(async () => {
      if (!auth.currentUser) return
      await auth.currentUser.reload()
      if (auth.currentUser.emailVerified) {
        clearInterval(interval)
        router.replace('/')
      }
    }, POLL_INTERVAL_MS)
    return () => clearInterval(interval)
  }, [router])

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  async function handleResend() {
    if (!auth.currentUser || cooldown > 0 || sending) return
    setSending(true)
    try {
      await sendEmailVerification(auth.currentUser)
      setCooldown(RESEND_COOLDOWN_S)
    } finally {
      setSending(false)
    }
  }

  return (
    <Card>
      <CardHeader className="items-center text-center">
        <MailCheck className="mb-2 size-8 text-primary" aria-hidden="true" />
        <CardTitle className="text-3xl font-semibold">Check your email</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4 text-center">
        <p className="text-sm leading-relaxed text-muted-foreground">
          We sent a verification link to {email}. Click the link to verify your account, then return here.
        </p>
        <Button variant="outline" onClick={handleResend} disabled={cooldown > 0 || sending}>
          {cooldown > 0 ? `Resend email (${cooldown}s)` : 'Resend email'}
        </Button>
      </CardContent>
    </Card>
  )
}
