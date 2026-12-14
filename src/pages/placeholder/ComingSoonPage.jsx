import { Construction } from 'lucide-react'

import { MessagePanel } from '@/components/common/MessagePanel'
import { PageHeader } from '@/components/common/PageHeader'

/** Temporary page for routes whose feature has not been built yet. */
export default function ComingSoonPage({ title }) {
  return (
    <>
      <PageHeader title={title} />
      <MessagePanel icon={Construction} title="Coming soon">
        This screen will be added in a later feature.
      </MessagePanel>
    </>
  )
}
