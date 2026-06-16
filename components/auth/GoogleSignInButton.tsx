'use client'
import { GoogleAuthProvider, signInWithRedirect } from 'firebase/auth'
import { auth } from '@/lib/firebase/client'
import { Button } from '@/components/ui/button'

export function GoogleSignInButton() {
  async function handleClick() {
    const provider = new GoogleAuthProvider()
    await signInWithRedirect(auth, provider)
  }

  return (
    <Button
      type="button"
      variant="outline"
      className="w-full"
      onClick={handleClick}
      aria-label="Continue with Google"
    >
      Continue with Google
    </Button>
  )
}
