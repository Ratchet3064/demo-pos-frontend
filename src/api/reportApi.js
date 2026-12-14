import { axiosClient } from '@/api/axiosClient'
import { cleanParams } from '@/api/cleanParams'

/** CSV downloads come back as a Blob plus the file name the server suggests. */
const download = (url, params) =>
  axiosClient.get(url, { params: cleanParams(params), responseType: 'blob' }).then((r) => ({
    blob: r.data,
    filename: /filename="?([^";]+)"?/.exec(r.headers['content-disposition'] ?? '')?.[1] ?? 'report.csv',
  }))

export const reportApi = {
  /** Today's figures; profit, margin and the 7-day chart only for an admin. */
  dashboard: () => axiosClient.get('/reports/dashboard').then((r) => r.data),
  /** { period, from, to, summary, buckets[], topItems[] }. Params: period, from, to. */
  revenue: (params) => axiosClient.get('/reports/revenue', { params: cleanParams(params) }).then((r) => r.data),
  exportRevenue: (params) => download('/reports/revenue/export', params),
  /** Active items at or below their reorder level. Params: category. */
  lowStock: (params) => axiosClient.get('/reports/low-stock', { params: cleanParams(params) }).then((r) => r.data),
  exportLowStock: (params) => download('/reports/low-stock/export', params),
}
