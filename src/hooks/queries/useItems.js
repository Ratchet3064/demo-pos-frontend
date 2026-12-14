import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { itemApi } from '@/api/itemApi'
import { queryKeys } from '@/constants/queryKeys'
import { useAuth } from '@/hooks/useAuth'

export function useItems(params, { enabled = true } = {}) {
  return useQuery({
    queryKey: queryKeys.items.list(params),
    queryFn: () => itemApi.list(params),
    placeholderData: keepPreviousData,
    enabled,
  })
}

export function useItem(id) {
  return useQuery({
    queryKey: queryKeys.items.detail(id),
    queryFn: () => itemApi.get(id),
    enabled: Boolean(id),
  })
}

export function useItemCategories() {
  return useQuery({
    queryKey: queryKeys.items.categories,
    queryFn: itemApi.categories,
    staleTime: 5 * 60 * 1000,
  })
}

export function useStockMovements(id, params) {
  return useQuery({
    queryKey: queryKeys.items.movements(id, params),
    queryFn: () => itemApi.stockMovements(id, params),
    enabled: Boolean(id),
    placeholderData: keepPreviousData,
  })
}

/** Number of active items at or below their reorder level (admin sidebar badge). */
export function useLowStockCount() {
  const { isAdmin } = useAuth()
  return useQuery({
    queryKey: queryKeys.items.lowStockCount,
    queryFn: () => itemApi.list({ lowStock: true, active: true, size: 1 }),
    select: (page) => page.totalElements,
    enabled: isAdmin,
    staleTime: 60 * 1000,
  })
}

/**
 * Any item change can affect lists, details, categories, low-stock counts and movements, and the
 * low-stock report and dashboard count.
 */
function useInvalidateItems() {
  const queryClient = useQueryClient()
  return () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.items.all })
    queryClient.invalidateQueries({ queryKey: queryKeys.reports.all })
  }
}

export function useCreateItem() {
  const invalidate = useInvalidateItems()
  return useMutation({ mutationFn: itemApi.create, onSuccess: invalidate })
}

export function useUpdateItem() {
  const invalidate = useInvalidateItems()
  return useMutation({ mutationFn: ({ id, body }) => itemApi.update(id, body), onSuccess: invalidate })
}

export function useSetItemStatus() {
  const invalidate = useInvalidateItems()
  return useMutation({ mutationFn: ({ id, active }) => itemApi.setStatus(id, active), onSuccess: invalidate })
}

export function useAdjustStock() {
  const invalidate = useInvalidateItems()
  return useMutation({ mutationFn: ({ id, body }) => itemApi.adjustStock(id, body), onSuccess: invalidate })
}
