import { useMemo } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { SelectField } from '@/components/forms/SelectField'
import { TextField } from '@/components/forms/TextField'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { FieldGroup } from '@/components/ui/field'
import { ROLE_LABELS, ROLES } from '@/constants/roles'
import { useCreateUser, useUpdateUser } from '@/hooks/queries/useUsers'
import { useAuth } from '@/hooks/useAuth'
import { emptyUserForm, makeUserSchema, toUserRequest, userToForm } from '@/schemas/userSchema'
import { applyServerErrors } from '@/utils/applyServerErrors'

const ROLE_OPTIONS = [ROLES.CASHIER, ROLES.ADMIN].map((role) => ({ value: role, label: ROLE_LABELS[role] }))

/** Create a user, or edit one when `user` is given (admin only, spec §4.2). */
export function UserFormDialog({ user, open, onOpenChange }) {
  const isEdit = Boolean(user)
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit user' : 'New user'}</DialogTitle>
          <DialogDescription>
            {isEdit ? `${user.fullName} (${user.username})` : 'They log in with this username and password.'}
          </DialogDescription>
        </DialogHeader>
        {open && <UserForm user={user} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  )
}

function UserForm({ user, onDone }) {
  const isEdit = Boolean(user)
  const { user: me, logout } = useAuth()
  const isSelf = isEdit && user.id === me?.id
  const createUser = useCreateUser()
  const updateUser = useUpdateUser()
  const mutation = isEdit ? updateUser : createUser

  const schema = useMemo(() => makeUserSchema(isEdit), [isEdit])
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: isEdit ? userToForm(user) : emptyUserForm,
    mode: 'onSubmit', // see LoginPage: on-blur validation can swallow the submit click
  })

  const onSubmit = (values) => {
    const body = toUserRequest(values)
    const options = {
      onSuccess: (saved) => {
        onDone()
        // The login token names the username, so renaming yourself ends your session.
        if (isSelf && saved.username !== user.username) {
          toast.success('Your username was changed. Please log in again with the new one.')
          logout()
          return
        }
        toast.success(isEdit ? `${saved.fullName} updated` : `${saved.fullName} can now log in as ${saved.username}`)
      },
      onError: (error) => {
        if (error.error === 'DUPLICATE') {
          form.setError('username', { type: 'server', message: error.message })
        } else if (!applyServerErrors(form, error)) {
          toast.error(error.message)
        }
      },
    }
    if (isEdit) {
      updateUser.mutate({ id: user.id, body }, options)
    } else {
      createUser.mutate(body, options)
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <TextField control={form.control} name="fullName" label="Full name" id="user-fullName" autoComplete="off" autoFocus />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            control={form.control}
            name="username"
            label="Username"
            id="user-username"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            description={isSelf ? 'Changing it logs you out.' : undefined}
          />
          <SelectField
            control={form.control}
            name="role"
            label="Role"
            options={ROLE_OPTIONS}
            id="user-role"
            disabled={isSelf}
            description={isSelf ? 'You cannot change your own role.' : undefined}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            control={form.control}
            name="password"
            label={isEdit ? 'New password' : 'Password'}
            id="user-password"
            type="password"
            autoComplete="new-password"
            description={isEdit ? 'Leave empty to keep the current one.' : 'At least 6 characters.'}
          />
          <TextField
            control={form.control}
            name="confirmPassword"
            label="Confirm password"
            id="user-confirmPassword"
            type="password"
            autoComplete="new-password"
          />
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onDone} disabled={mutation.isPending}>
            Cancel
          </Button>
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending && <Loader2 className="animate-spin" />}
            {isEdit ? 'Save changes' : 'Add user'}
          </Button>
        </DialogFooter>
      </FieldGroup>
    </form>
  )
}
