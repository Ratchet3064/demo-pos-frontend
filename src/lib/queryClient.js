import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      // Retry once on network/server errors only; 4xx answers will not change on retry.
      retry: (failureCount, error) => failureCount < 1 && (error?.status === 0 || error?.status >= 500),
    },
  },
})
