import { toast } from 'sonner'

import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { useSetCustomerStatus } from '@/hooks/queries/useCustomers'

/** Confirms activating or deactivating `customer` (admin only). Closed when `customer` is null. */
export function CustomerStatusDialog({ customer, onClose }) {
  const setStatus = useSetCustomerStatus()
  const deactivating = customer?.active

  const confirm = () => {
    setStatus.mutate(
      { id: customer.id, active: !customer.active },
      {
        onSuccess: () => toast.success(`${customer.name} ${deactivating ? 'deactivated' : 'activated'}`),
        onError: (error) => toast.error(error.message),
        onSettled: onClose,
      },
    )
  }

  return (
    <ConfirmDialog
      open={customer !== null}
      onOpenChange={(open) => !open && onClose()}
      title={deactivating ? `Deactivate ${customer?.name}?` : `Activate ${customer?.name}?`}
      description={
        deactivating
          ? 'They can no longer be attached to new sales. Their past orders are kept.'
          : 'They can be attached to sales again.'
      }
      confirmLabel={deactivating ? 'Deactivate' : 'Activate'}
      destructive={deactivating}
      pending={setStatus.isPending}
      onConfirm={confirm}
    />
  )
}
