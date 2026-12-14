import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { userApi } from '@/api/userApi'
import { queryKeys } from '@/constants/queryKeys'

/** All users (admin only, so pass enabled: false for a cashier). */
export function useUsers({ enabled = true } = {}) {
  return useQuery({
    queryKey: queryKeys.users.list,
    queryFn: userApi.list,
    enabled,
    staleTime: 5 * 60 * 1000,
  })
}

/** User changes refresh the list and the logged-in user's own name and role. */
function useInvalidateUsers() {
  const queryClient = useQueryClient()
  return () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.users.all })
    queryClient.invalidateQueries({ queryKey: queryKeys.auth.me })
  }
}

export function useCreateUser() {
  const invalidate = useInvalidateUsers()
  return useMutation({ mutationFn: userApi.create, onSuccess: invalidate })
}

export function useUpdateUser() {
  const invalidate = useInvalidateUsers()
  return useMutation({ mutationFn: ({ id, body }) => userApi.update(id, body), onSuccess: invalidate })
}

export function useSetUserStatus() {
  const invalidate = useInvalidateUsers()
  return useMutation({ mutationFn: ({ id, active }) => userApi.setStatus(id, active), onSuccess: invalidate })
}
