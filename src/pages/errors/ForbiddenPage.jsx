import { ShieldX } from 'lucide-react'
import { Link } from 'react-router'

import { MessagePanel } from '@/components/common/MessagePanel'
import { Button } from '@/components/ui/button'

export default function ForbiddenPage() {
  return (
    <MessagePanel
      icon={ShieldX}
      title="Not authorised"
      action={
        <Button asChild>
          <Link to="/">Go to dashboard</Link>
        </Button>
      }
    >
      Your role does not have access to this page. Ask an administrator if you need it.
    </MessagePanel>
  )
}
