import { useQuery } from '@tanstack/react-query'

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
