import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { orderApi } from '@/api/orderApi'
import { queryKeys } from '@/constants/queryKeys'

export function useOrder(id) {
  return useQuery({
    queryKey: queryKeys.orders.detail(id),
    queryFn: () => orderApi.get(id),
    enabled: Boolean(id),
  })
}

/** A sale changes stock, low-stock counts, customer totals and order lists. */
export function useCheckout() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: orderApi.checkout,
    onSuccess: (order) => {
      queryClient.setQueryData(queryKeys.orders.detail(order.id), order)
      queryClient.invalidateQueries({ queryKey: queryKeys.items.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.customers.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all, refetchType: 'none' })
    },
  })
}
