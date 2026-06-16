/**
 * Firebase Auth Emulator Integration Tests
 * Phase 3 — Authentication, Wave 0 (AUTH-01, AUTH-03, AUTH-05)
 *
 * Prerequisites:
 *   - Firebase Auth emulator running at 127.0.0.1:9099
 *   - Start with: pnpm emulators (or pnpm dev in another terminal)
 *   - Run with: cd my-app && pnpm test:rules -- lib/firebase/__tests__/auth.test.ts
 *
 * Uses the firebase/auth client SDK directly against connectAuthEmulator —
 * NOT @firebase/rules-unit-testing, which only covers Firestore/Storage rules.
 */

import { initializeApp, deleteApp, type FirebaseApp } from 'firebase/app'
import {
  getAuth,
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
  type Auth,
} from 'firebase/auth'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

let app: FirebaseApp
let auth: Auth

beforeAll(() => {
  app = initializeApp({ projectId: 'demo-easyappointment', apiKey: 'fake-api-key' }, 'auth-test-app')
  auth = getAuth(app)
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
})

afterAll(async () => {
  await deleteApp(app)
})

function uniqueEmail() {
  return `test-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`
}

describe('Firebase Auth emulator — sign-up, sign-in, password reset', () => {
  it('AUTH-01: sign-up creates a Firebase Auth user', async () => {
    const email = uniqueEmail()
    const { user } = await createUserWithEmailAndPassword(auth, email, 'password123')
    expect(user.email).toBe(email)
  })

  it('AUTH-03: sign-in succeeds with correct credentials', async () => {
    const email = uniqueEmail()
    await createUserWithEmailAndPassword(auth, email, 'password123')
    await signOut(auth)
    const { user } = await signInWithEmailAndPassword(auth, email, 'password123')
    expect(user.email).toBe(email)
  })

  it('AUTH-03: sign-in fails with wrong password', async () => {
    const email = uniqueEmail()
    await createUserWithEmailAndPassword(auth, email, 'password123')
    await signOut(auth)
    await expect(signInWithEmailAndPassword(auth, email, 'wrong-password')).rejects.toMatchObject({
      code: expect.stringMatching(/auth\/(invalid-credential|wrong-password)/),
    })
  })

  it('AUTH-05: password reset email can be requested for an existing account', async () => {
    const email = uniqueEmail()
    await createUserWithEmailAndPassword(auth, email, 'password123')
    await expect(sendPasswordResetEmail(auth, email)).resolves.toBeUndefined()
  })

  it('AUTH-06: password change succeeds for a freshly authenticated session', async () => {
    const email = uniqueEmail()
    const { user } = await createUserWithEmailAndPassword(auth, email, 'password123')
    // Freshly created/signed-in session — Firebase's "recent login" window is satisfied,
    // so updatePassword should succeed without needing reauthenticateWithCredential.
    await updatePassword(user, 'newPassword456')
    await signOut(auth)
    const { user: reSignedIn } = await signInWithEmailAndPassword(auth, email, 'newPassword456')
    expect(reSignedIn.email).toBe(email)
  })

  it('AUTH-06: reauthenticateWithCredential succeeds with correct current password', async () => {
    const email = uniqueEmail()
    const { user } = await createUserWithEmailAndPassword(auth, email, 'password123')
    const credential = EmailAuthProvider.credential(email, 'password123')
    await expect(reauthenticateWithCredential(user, credential)).resolves.toBeDefined()
  })
})
