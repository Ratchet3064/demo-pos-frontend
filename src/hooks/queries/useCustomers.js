import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { customerApi } from '@/api/customerApi'
import { queryKeys } from '@/constants/queryKeys'

export function useCustomers(params) {
  return useQuery({
    queryKey: queryKeys.customers.list(params),
    queryFn: () => customerApi.list(params),
    placeholderData: keepPreviousData,
  })
}

export function useCustomer(id) {
  return useQuery({
    queryKey: queryKeys.customers.detail(id),
    queryFn: () => customerApi.get(id),
    enabled: Boolean(id),
  })
}

function useInvalidateCustomers() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: queryKeys.customers.all })
}

export function useCreateCustomer() {
  const invalidate = useInvalidateCustomers()
  return useMutation({ mutationFn: customerApi.create, onSuccess: invalidate })
}

export function useUpdateCustomer() {
  const invalidate = useInvalidateCustomers()
  return useMutation({ mutationFn: ({ id, body }) => customerApi.update(id, body), onSuccess: invalidate })
}

export function useSetCustomerStatus() {
  const invalidate = useInvalidateCustomers()
  return useMutation({ mutationFn: ({ id, active }) => customerApi.setStatus(id, active), onSuccess: invalidate })
}
