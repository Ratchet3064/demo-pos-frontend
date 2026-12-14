import { AlertTriangle } from 'lucide-react'

import { MessagePanel } from '@/components/common/MessagePanel'
import { Button } from '@/components/ui/button'

/** Shows an API error ({ message }) with an optional retry. */
export function ErrorState({ error, onRetry, title = 'Something went wrong' }) {
  return (
    <MessagePanel
      icon={AlertTriangle}
      title={title}
      action={
        onRetry && (
          <Button variant="outline" onClick={onRetry}>
            Try again
          </Button>
        )
      }
    >
      {error?.message ?? 'The data could not be loaded.'}
    </MessagePanel>
  )
}
