import { SearchX } from 'lucide-react'
import { Link } from 'react-router'

import { MessagePanel } from '@/components/common/MessagePanel'
import { Button } from '@/components/ui/button'

export default function NotFoundPage() {
  return (
    <MessagePanel
      icon={SearchX}
      title="Page not found"
      action={
        <Button asChild>
          <Link to="/">Go to dashboard</Link>
        </Button>
      }
    >
      The page you are looking for does not exist.
    </MessagePanel>
  )
}
