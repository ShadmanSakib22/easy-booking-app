'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { doc, updateDoc } from 'firebase/firestore'
import { Loader2 } from 'lucide-react'
import { db } from '@/lib/firebase/client'
import { useAuth } from '@/components/auth/AuthProvider'
import { Guard } from '@/components/auth/Guard'
import { usernameSchema, type UsernameInput } from '@/lib/firebase/auth-schemas'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

function UsernameForm() {
  const { user } = useAuth()
  const router = useRouter()
  const [submitError, setSubmitError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<UsernameInput>({ resolver: zodResolver(usernameSchema) })
  const liveUsername = useWatch({ control, name: 'username' }) || ''

  async function onSubmit(values: UsernameInput) {
    if (!user) return
    setSubmitError(null)
    try {
      await updateDoc(doc(db, 'users', user.uid), { username: values.username })
      router.push('/')
    } catch {
      setSubmitError('Could not save username. Please try again.')
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-3xl font-semibold">Choose a username</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <p className="text-sm text-muted-foreground">
          This will be your public profile URL: easyappointment.app/u/{liveUsername || '...'}
        </p>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          {submitError && <p className="text-sm text-destructive">{submitError}</p>}
          <div className="flex flex-col gap-2">
            <Label htmlFor="username">Username</Label>
            <Input id="username" autoComplete="off" {...register('username')} />
            {errors.username && <p className="text-sm text-destructive">{errors.username.message}</p>}
          </div>
          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting && <Loader2 className="animate-spin" />}
            Continue
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

export default function UsernameOnboardingPage() {
  return (
    <Guard requireVerified={false}>
      <UsernameForm />
    </Guard>
  )
}
