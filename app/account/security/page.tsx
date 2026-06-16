'use client'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
} from 'firebase/auth'
import { Loader2 } from 'lucide-react'
import { auth } from '@/lib/firebase/client'
import { Guard } from '@/components/auth/Guard'
import { changePasswordSchema, type ChangePasswordInput } from '@/lib/firebase/auth-schemas'
import { getAuthErrorMessage } from '@/lib/firebase/auth-errors'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'

function ChangePasswordForm() {
  const [formError, setFormError] = useState<string | null>(null)
  const [needsReauth, setNeedsReauth] = useState(false)
  const [success, setSuccess] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordInput>({ resolver: zodResolver(changePasswordSchema) })

  async function attemptUpdatePassword(newPassword: string) {
    const user = auth.currentUser
    if (!user) return
    await updatePassword(user, newPassword)
    setSuccess(true)
    setNeedsReauth(false)
  }

  async function onSubmit(values: ChangePasswordInput) {
    setFormError(null)
    setSuccess(false)
    const user = auth.currentUser
    if (!user || !user.email) return

    try {
      if (needsReauth) {
        const credential = EmailAuthProvider.credential(user.email, values.currentPassword)
        await reauthenticateWithCredential(user, credential)
      }
      await attemptUpdatePassword(values.newPassword)
    } catch (err: unknown) {
      const code = (err as { code?: string }).code ?? 'unknown'
      if (code === 'auth/requires-recent-login' && !needsReauth) {
        setNeedsReauth(true)
        setFormError(getAuthErrorMessage(code))
      } else {
        setFormError(getAuthErrorMessage(code))
      }
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-3xl font-semibold">Change password</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {success && (
          <Alert>
            <AlertDescription>Your password has been updated.</AlertDescription>
          </Alert>
        )}
        {formError && (
          <Alert variant="destructive">
            <AlertDescription>{formError}</AlertDescription>
          </Alert>
        )}
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          {needsReauth && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="currentPassword">Current password</Label>
              <Input
                id="currentPassword"
                type="password"
                autoComplete="current-password"
                {...register('currentPassword')}
              />
              {errors.currentPassword && (
                <p className="text-sm text-destructive">{errors.currentPassword.message}</p>
              )}
            </div>
          )}
          <div className="flex flex-col gap-2">
            <Label htmlFor="newPassword">New password</Label>
            <Input id="newPassword" type="password" autoComplete="new-password" {...register('newPassword')} />
            {errors.newPassword && <p className="text-sm text-destructive">{errors.newPassword.message}</p>}
          </div>
          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting && <Loader2 className="animate-spin" />}
            Update password
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

export default function AccountSecurityPage() {
  return (
    <Guard requireVerified={true}>
      <ChangePasswordForm />
    </Guard>
  )
}
