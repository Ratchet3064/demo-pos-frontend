import { z } from 'zod'

import { money, optionalText, wholeNumber } from '@/schemas/fields'

// Mirrors ItemCreateRequest / ItemUpdateRequest on the backend.
// Selling below cost is allowed (clearance), so it is a warning in the form, not a schema error.
const itemFields = {
  sku: z.string().trim().min(1, 'SKU is required').max(50, 'At most 50 characters'),
  name: z.string().trim().min(1, 'Name is required').max(150, 'At most 150 characters'),
  category: optionalText(60),
  unit: optionalText(20),
  costPrice: money('Enter the cost price'),
  sellingPrice: money('Enter the selling price', { min: 0.01, minMessage: 'Must be greater than 0' }),
  reorderLevel: wholeNumber('Enter the reorder level'),
}

export const itemCreateSchema = z.object({
  ...itemFields,
  stockQuantity: wholeNumber('Enter the opening stock'),
})

export const itemUpdateSchema = z.object(itemFields)

export const emptyItemForm = {
  sku: '',
  name: '',
  category: '',
  unit: 'pcs',
  costPrice: '',
  sellingPrice: '',
  stockQuantity: '0',
  reorderLevel: '10',
}

/** Form values for an existing item (inputs hold strings). */
export function itemToForm(item) {
  return {
    sku: item.sku,
    name: item.name,
    category: item.category ?? '',
    unit: item.unit ?? 'pcs',
    costPrice: String(item.costPrice),
    sellingPrice: String(item.sellingPrice),
    reorderLevel: String(item.reorderLevel),
  }
}
