import { toast } from 'sonner'

import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { useSetUserStatus } from '@/hooks/queries/useUsers'

/** Confirms activating or deactivating `user`. Closed when `user` is null. */
export function UserStatusDialog({ user, onClose }) {
  const setStatus = useSetUserStatus()
  const deactivating = user?.active

  const confirm = () => {
    setStatus.mutate(
      { id: user.id, active: !user.active },
      {
        onSuccess: () => toast.success(`${user.fullName} ${deactivating ? 'deactivated' : 'activated'}`),
        onError: (error) => toast.error(error.message),
        onSettled: onClose,
      },
    )
  }

  return (
    <ConfirmDialog
      open={user !== null}
      onOpenChange={(open) => !open && onClose()}
      title={deactivating ? `Deactivate ${user?.fullName}?` : `Activate ${user?.fullName}?`}
      description={
        deactivating
          ? 'They are logged out and can no longer log in. Their past sales are kept.'
          : `They can log in again as ${user?.username}.`
      }
      confirmLabel={deactivating ? 'Deactivate' : 'Activate'}
      destructive={deactivating}
      pending={setStatus.isPending}
      onConfirm={confirm}
    />
  )
}
