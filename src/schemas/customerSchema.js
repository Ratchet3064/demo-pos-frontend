import { z } from 'zod'

import { optionalText } from '@/schemas/fields'

// Mirrors CustomerRequest on the backend. Spaces and dashes typed in a phone number are removed.
export const customerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100, 'At most 100 characters'),
  phone: z
    .string()
    .transform((value) => value.replace(/[\s-]/g, ''))
    .pipe(
      z
        .string()
        .min(1, 'Phone number is required')
        .regex(/^0\d{9}$/, 'Enter 10 digits starting with 0, e.g. 0771234567'),
    ),
  email: optionalText(150).refine((value) => value === '' || z.email().safeParse(value).success, 'Enter a valid email'),
  address: optionalText(255),
})

export const emptyCustomerForm = { name: '', phone: '', email: '', address: '' }

/** Form values for an existing customer (inputs hold strings). */
export function customerToForm(customer) {
  return {
    name: customer.name,
    phone: customer.phone,
    email: customer.email ?? '',
    address: customer.address ?? '',
  }
}
