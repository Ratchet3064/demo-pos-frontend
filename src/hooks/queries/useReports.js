import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'

import { reportApi } from '@/api/reportApi'
import { queryKeys } from '@/constants/queryKeys'
import { downloadFile } from '@/utils/downloadFile'

export function useDashboard() {
  return useQuery({ queryKey: queryKeys.reports.dashboard, queryFn: reportApi.dashboard })
}

export function useRevenueReport(params) {
  return useQuery({
    queryKey: queryKeys.reports.revenue(params),
    queryFn: () => reportApi.revenue(params),
    placeholderData: keepPreviousData,
  })
}

export function useLowStockReport(params) {
  return useQuery({
    queryKey: queryKeys.reports.lowStock(params),
    queryFn: () => reportApi.lowStock(params),
    placeholderData: keepPreviousData,
  })
}

/** Downloads a CSV export. `exportFn` is reportApi.exportRevenue or reportApi.exportLowStock. */
export function useCsvExport(exportFn) {
  return useMutation({
    mutationFn: exportFn,
    onSuccess: ({ blob, filename }) => downloadFile(blob, filename),
  })
}
