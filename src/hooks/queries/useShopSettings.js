import { useQuery } from '@tanstack/react-query'

import { settingsApi } from '@/api/settingsApi'
import { queryKeys } from '@/constants/queryKeys'

export function useShopSettings() {
  return useQuery({
    queryKey: queryKeys.settings.shop,
    queryFn: settingsApi.getShop,
    staleTime: 10 * 60 * 1000,
  })
}
