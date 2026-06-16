import 'server-only'
// Firebase Admin SDK singleton — SERVER ONLY.
// This file imports 'server-only' which causes a build error if it is ever
// imported from a "use client" component or the client bundle.
//
// Import adminDb and adminAuth only in:
//   - app/api/**/*.ts (Route Handlers)
//   - Server Actions (if used in future phases)
//   - scripts/ (seed scripts, admin utilities)
//
// Source: https://firebase.google.com/docs/admin/setup
// Credential pattern: benmvp.com/blog/initializing-firebase-admin-node-sdk-env-vars/

import { getApps, initializeApp, type App } from 'firebase-admin/app'
import { credential } from 'firebase-admin'
import { getFirestore } from 'firebase-admin/firestore'
import { getAuth } from 'firebase-admin/auth'

function getAdminApp(): App {
  // getApps() guard prevents "Firebase App named '[DEFAULT]' already exists"
  // across multiple imports in the same process (e.g. multiple Route Handlers).
  if (getApps().length > 0) {
    return getApps()[0]
  }

  return initializeApp({
    credential: credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID!,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL!,
      // FIREBASE_PRIVATE_KEY is stored with literal \n in env vars (Vercel, .env.local).
      // .replace(/\\n/g, '\n') converts them back to real newlines for the PEM parser.
      privateKey: process.env.FIREBASE_PRIVATE_KEY!.replace(/\\n/g, '\n'),
    }),
  })
}

const adminApp = getAdminApp()

export const adminDb = getFirestore(adminApp)
export const adminAuth = getAuth(adminApp)
