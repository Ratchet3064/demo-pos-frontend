import { z } from 'zod'

import { optionalText } from '@/schemas/fields'

// Mirrors ShopSettingsRequest on the backend.
export const shopSettingsSchema = z.object({
  shopName: z.string().trim().min(1, 'Shop name is required').max(100, 'At most 100 characters'),
  address: optionalText(255),
  phone: optionalText(20),
  receiptFooter: optionalText(255),
})

export function settingsToForm(settings) {
  return {
    shopName: settings?.shopName ?? '',
    address: settings?.address ?? '',
    phone: settings?.phone ?? '',
    receiptFooter: settings?.receiptFooter ?? '',
  }
}

/** Empty optional fields are sent as null so they are left off the bill. */
export function toShopSettingsRequest(values) {
  return {
    shopName: values.shopName,
    address: values.address || null,
    phone: values.phone || null,
    receiptFooter: values.receiptFooter || null,
  }
}
