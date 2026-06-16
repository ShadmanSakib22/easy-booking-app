// Centralized Firebase Auth error-code-to-message map.
// Firebase Auth error codes must never reach the UI as raw strings — every
// auth form routes its caught error through getAuthErrorMessage().
//
// Security note (T-03-01): wrong-password, invalid-credential, and
// user-not-found all map to the SAME generic message to prevent
// account-enumeration via distinguishable error responses.
// Source: .planning/phases/03-authentication/03-RESEARCH.md Pattern 4

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  'auth/email-already-in-use': 'An account with this email already exists.',
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/weak-password': 'Password must be at least 6 characters.',
  'auth/wrong-password': 'Incorrect email or password.',
  'auth/invalid-credential': 'Incorrect email or password.',
  'auth/user-not-found': 'Incorrect email or password.',
  'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
  'auth/popup-closed-by-user': 'Sign-in was cancelled.',
  'auth/requires-recent-login': 'For security, please sign in again before changing your password.',
  'auth/network-request-failed': 'Network error. Please check your connection and try again.',
}

export function getAuthErrorMessage(code: string): string {
  return AUTH_ERROR_MESSAGES[code] ?? 'Something went wrong. Please try again.'
}
