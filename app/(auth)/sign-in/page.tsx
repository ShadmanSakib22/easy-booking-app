import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { SignInForm } from '@/components/auth/SignInForm'
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton'

export default function SignInPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-3xl font-semibold">Welcome back</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <SignInForm />
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <div className="h-px flex-1 bg-border" />
          <span>OR</span>
          <div className="h-px flex-1 bg-border" />
        </div>
        <GoogleSignInButton />
        <div className="flex flex-col items-center gap-2 text-sm">
          <Link href="/forgot-password" className="text-primary underline-offset-4 hover:underline">
            Forgot password?
          </Link>
          <p className="text-muted-foreground">
            Don&apos;t have an account?{' '}
            <Link href="/sign-up" className="text-primary underline-offset-4 hover:underline">
              Create account
            </Link>
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
