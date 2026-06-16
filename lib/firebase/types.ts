// TypeScript interfaces for all 5 Firestore collections.
// These are the canonical document shapes — every Phase 3–12 plan imports from here.
// Schema source: .planning/phases/02-firebase-foundation/02-CONTEXT.md §D-02
//
// Timestamp: use firebase/firestore Timestamp (client) or firebase-admin/firestore Timestamp (admin).
// This file uses the CLIENT SDK Timestamp for use in "use client" components.
// Admin SDK code should cast or use firebase-admin/firestore Timestamp directly.

import { Timestamp, FieldValue } from 'firebase/firestore'

// ---- Shared enums / union types ----

export type SlotStatus = 'available' | 'pending' | 'booked' | 'unavailable'
export type BookingStatus = 'confirmed' | 'cancelled' | 'pending_payment'
export type PaymentStatus = 'not_required' | 'paid' | 'pending' | 'failed'
export type CalendarStatus = 'draft' | 'published' | 'archived'
export type CalendarVisibility = 'public' | 'invite-only'

// ---- Collection: users/{uid} ----

export interface UserDoc {
  uid: string
  email: string
  displayName: string
  username: string          // used for /u/[username] (PROF-04)
  bio: string
  photoURL: string | null
  emailVerified: boolean
  createdAt: Timestamp
  updatedAt: Timestamp
}

// ---- Collection: calendars/{calendarId} ----

export interface DailySlotConfig {
  startTime: string         // "09:00" HH:mm local-agnostic
  endTime: string           // "17:00"
  durationMinutes: number
}

export interface PaymentConfig {
  amount: number            // in cents
  currency: string          // e.g. "usd"
  description: string
}

export interface CalendarDoc {
  id: string
  creatorId: string         // Firebase Auth uid
  title: string
  status: CalendarStatus
  visibility: CalendarVisibility
  startDate: string         // UTC date "2026-05-19" — matches PKG-02 contract
  endDate: string           // UTC date "2026-05-30"
  dailySlotConfig: DailySlotConfig
  invitedEmails: string[]   // whitelist for invite-only calendars (INV-01)
  isPaid: boolean
  paymentConfig: PaymentConfig | null   // null when isPaid is false
  smtpConfigEncrypted: string | null    // AES-256 encrypted blob (SMTP-03); null = platform default
  googleCalendarConnected: boolean
  createdAt: Timestamp
  updatedAt: Timestamp
}

// ---- Collection: slots/{slotId} ----

export interface SlotDoc {
  id: string
  calendarId: string
  creatorId: string         // denormalized from calendar — required for security rules without cross-doc reads
  date: string              // UTC date key "2026-05-19" (Phase 1 D-02)
  startUtc: string          // ISO 8601 "2026-05-19T09:00:00Z" (Phase 1 D-01)
  endUtc: string            // ISO 8601 "2026-05-19T10:00:00Z"
  status: SlotStatus
  bookingId: string | null
  pendingExpiresAt: Timestamp | null    // PAY-04: auto-reset after 30 min
  createdAt: Timestamp
  updatedAt: Timestamp
}

// Write variant: timestamps may be server FieldValue on creation
export type SlotDocWrite = Omit<SlotDoc, 'createdAt' | 'updatedAt'> & {
  createdAt: Timestamp | FieldValue
  updatedAt: Timestamp | FieldValue
}

// ---- Collection: bookings/{bookingId} ----

export interface BookingDoc {
  id: string
  slotId: string
  calendarId: string
  creatorId: string         // denormalized — for dashboard queries (DASH-01, DASH-02)
  bookerEmail: string
  bookerUid: string | null  // null for guest bookers
  status: BookingStatus
  stripeSessionId: string | null
  stripeEventId: string | null   // idempotency key (PAY-06)
  paymentStatus: PaymentStatus
  createdAt: Timestamp
  updatedAt: Timestamp
}

// ---- Collection: invites/{inviteId} — OTP verification tokens ----

export interface InviteDoc {
  id: string
  calendarId: string
  email: string             // the email the OTP was sent to
  token: string             // 6-digit code (SHA-256 HMAC hashed — see RESEARCH.md §OTP)
  used: boolean             // set atomically to true on first use (INV-04)
  expiresAt: Timestamp      // 15 minutes from creation (INV-04)
  createdAt: Timestamp
}
