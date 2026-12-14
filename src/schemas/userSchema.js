import { z } from 'zod'

import { ROLES } from '@/constants/roles'

// Mirrors UserCreateRequest / UserUpdateRequest on the backend.
const username = z
  .string()
  .trim()
  .min(3, 'At least 3 characters')
  .max(50, 'At most 50 characters')
  .regex(/^[A-Za-z0-9._-]+$/, "Only letters, digits, '.', '_' and '-'")

const password = z.string().min(6, 'At least 6 characters').max(100, 'At most 100 characters')

/** A new user needs a password; when editing, an empty password keeps the current one. */
export function makeUserSchema(isEdit) {
  return z
    .object({
      fullName: z.string().trim().min(1, 'Full name is required').max(100, 'At most 100 characters'),
      username,
      password: isEdit ? z.union([z.literal(''), password]) : password,
      confirmPassword: z.string(),
      role: z.enum([ROLES.ADMIN, ROLES.CASHIER], { error: 'Choose a role' }),
    })
    .refine((values) => values.password === values.confirmPassword, {
      path: ['confirmPassword'],
      message: 'Passwords do not match',
    })
}

export const emptyUserForm = { fullName: '', username: '', password: '', confirmPassword: '', role: ROLES.CASHIER }

export function userToForm(user) {
  return { fullName: user.fullName, username: user.username, password: '', confirmPassword: '', role: user.role }
}

/** Request body: an empty password (edit) is sent as null, meaning "keep the current one". */
export function toUserRequest({ fullName, username, password, role }) {
  return { fullName, username, password: password || null, role }
}
