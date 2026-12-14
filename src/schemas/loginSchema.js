import { z } from 'zod'

// Mirrors LoginRequest on the backend (@NotBlank username, @NotBlank password).
export const loginSchema = z.object({
  username: z.string().trim().min(1, 'Username is required').max(50, 'Username is too long'),
  password: z.string().min(1, 'Password is required'),
})
