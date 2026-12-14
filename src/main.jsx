import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'

import './index.css'
import App from '@/App'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { AuthProvider } from '@/context/AuthProvider'
import { CartProvider } from '@/context/CartProvider'
import { queryClient } from '@/lib/queryClient'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <CartProvider>
          <TooltipProvider>
            <App />
          </TooltipProvider>
        </CartProvider>
      </AuthProvider>
      {/* The app has no dark mode yet, so toasts must not follow the OS theme */}
      <Toaster theme="light" richColors position="bottom-right" className="print:hidden" />
    </QueryClientProvider>
  </StrictMode>,
)
