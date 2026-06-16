// Zod schemas for all auth forms — the single source of truth for field
// validation, shared between react-hook-form (client) and any server-side
// parsing. Source: .planning/phases/03-authentication/03-CONTEXT.md D-12

import { z } from 'zod'

export const signUpSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
})
export type SignUpInput = z.infer<typeof signUpSchema>

export const signInSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
})
export type SignInInput = z.infer<typeof signInSchema>

export const forgotPasswordSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
})
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required.'),
  newPassword: z.string().min(8, 'Password must be at least 8 characters.'),
})
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>

export const usernameSchema = z.object({
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters.')
    .max(30, 'Username must be at most 30 characters.')
    .regex(/^[a-z0-9_-]+$/, 'Username can only contain lowercase letters, numbers, hyphens, and underscores.'),
})
export type UsernameInput = z.infer<typeof usernameSchema>
