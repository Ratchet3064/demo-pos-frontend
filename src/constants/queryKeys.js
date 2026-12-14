// Central TanStack Query keys. Mutations invalidate by these prefixes (architecture §3.6).
export const queryKeys = {
  auth: {
    me: ['auth', 'me'],
  },
}
