import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { customerApi } from '@/api/customerApi'
import { orderApi } from '@/api/orderApi'
import { queryKeys } from '@/constants/queryKeys'

export function useOrders(params) {
  return useQuery({
    queryKey: queryKeys.orders.list(params),
    queryFn: () => orderApi.list(params),
    placeholderData: keepPreviousData,
  })
}

export function useOrder(id) {
  return useQuery({
    queryKey: queryKeys.orders.detail(id),
    queryFn: () => orderApi.get(id),
    enabled: Boolean(id),
  })
}

export function useCustomerOrders(customerId, params) {
  return useQuery({
    queryKey: queryKeys.customers.orders(customerId, params),
    queryFn: () => customerApi.orders(customerId, params),
    enabled: Boolean(customerId),
    placeholderData: keepPreviousData,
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
      queryClient.invalidateQueries({ queryKey: queryKeys.reports.all, refetchType: 'none' })
    },
  })
}

/** A void returns stock and takes the order out of customer totals, so the same caches go stale. */
export function useVoidOrder() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, reason }) => orderApi.void(id, reason),
    onSuccess: (order) => {
      queryClient.setQueryData(queryKeys.orders.detail(order.id), order)
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.items.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.customers.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.reports.all })
    },
  })
}
