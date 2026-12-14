/**
 * Puts backend field errors (ApiErrorResponse.fieldErrors) on the matching form fields.
 * Returns true if at least one field was marked, so the caller can skip a generic toast.
 */
export function applyServerErrors(form, error, fieldMap = {}) {
  const entries = Object.entries(error?.fieldErrors ?? {})
  entries.forEach(([field, message]) => {
    form.setError(fieldMap[field] ?? field, { type: 'server', message })
  })
  return entries.length > 0
}
