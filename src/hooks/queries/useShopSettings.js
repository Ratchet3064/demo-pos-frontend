import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { settingsApi } from '@/api/settingsApi'
import { queryKeys } from '@/constants/queryKeys'

export function useShopSettings() {
  return useQuery({
    queryKey: queryKeys.settings.shop,
    queryFn: settingsApi.getShop,
    staleTime: 10 * 60 * 1000,
  })
}

export function useUpdateShopSettings() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: settingsApi.updateShop,
    onSuccess: (saved) => queryClient.setQueryData(queryKeys.settings.shop, saved),
  })
}
