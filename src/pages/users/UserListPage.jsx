import { useState } from 'react'
import { MoreHorizontal, Pencil, Plus, Power, PowerOff, UserSearch } from 'lucide-react'

import { ErrorState } from '@/components/common/ErrorState'
import { LoadingState } from '@/components/common/LoadingState'
import { MessagePanel } from '@/components/common/MessagePanel'
import { PageHeader } from '@/components/common/PageHeader'
import { SearchInput } from '@/components/common/SearchInput'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ROLE_LABELS, ROLES } from '@/constants/roles'
import { useUsers } from '@/hooks/queries/useUsers'
import { useAuth } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'
import { UserFormDialog } from '@/pages/users/components/UserFormDialog'
import { UserStatusDialog } from '@/pages/users/components/UserStatusDialog'
import { formatDate } from '@/utils/formatDate'

const ALL = 'all'

function RoleBadge({ role }) {
  return role === ROLES.ADMIN ? (
    <Badge variant="outline" className="border-violet-300 bg-violet-50 text-violet-800">
      {ROLE_LABELS[role]}
    </Badge>
  ) : (
    <Badge variant="outline">{ROLE_LABELS[role]}</Badge>
  )
}

/**
 * /users (admin): staff accounts (spec §4.2). Users are never deleted, only deactivated. An admin
 * cannot deactivate themselves or change their own role. The list is short, so it is filtered here.
 */
export default function UserListPage() {
  const { user: me } = useAuth()
  const usersQuery = useUsers()
  const [search, setSearch] = useState('')
  const [role, setRole] = useState(ALL)
  const [status, setStatus] = useState(ALL)
  // null = closed, {} = new user, a user = edit
  const [formUser, setFormUser] = useState(null)
  const [statusUser, setStatusUser] = useState(null)

  const text = search.trim().toLowerCase()
  const users = (usersQuery.data ?? []).filter(
    (u) =>
      (!text || u.fullName.toLowerCase().includes(text) || u.username.toLowerCase().includes(text)) &&
      (role === ALL || u.role === role) &&
      (status === ALL || u.active === (status === 'active')),
  )
  const hasFilters = Boolean(text || role !== ALL || status !== ALL)

  return (
    <>
      <PageHeader
        title="Users"
        description="Staff accounts and roles"
        actions={
          <Button onClick={() => setFormUser({})}>
            <Plus />
            New user
          </Button>
        }
      />

      <Card>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-2 md:flex-row md:items-center">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search by name or username"
              className="md:w-72"
              aria-label="Search users"
            />
            <Select value={role} onValueChange={setRole}>
              <SelectTrigger className="md:w-36" aria-label="Role">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All roles</SelectItem>
                <SelectItem value={ROLES.ADMIN}>Admin</SelectItem>
                <SelectItem value={ROLES.CASHIER}>Cashier</SelectItem>
              </SelectContent>
            </Select>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="md:w-36" aria-label="Status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All statuses</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {usersQuery.isPending ? (
            <LoadingState label="Loading users…" />
          ) : usersQuery.isError ? (
            <ErrorState error={usersQuery.error} onRetry={usersQuery.refetch} />
          ) : users.length === 0 ? (
            <MessagePanel icon={UserSearch} title={hasFilters ? 'No matching users' : 'No users yet'}>
              {hasFilters ? 'Try a different name or clear the filters.' : 'Users you add will appear here.'}
            </MessagePanel>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Username</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden md:table-cell">Added</TableHead>
                  <TableHead className="w-12">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u) => {
                  const isSelf = u.id === me?.id
                  return (
                    <TableRow key={u.id} className={cn(!u.active && 'text-muted-foreground')}>
                      <TableCell className="font-medium">
                        {u.fullName}
                        {isSelf && <span className="ml-2 text-xs font-normal text-muted-foreground">(you)</span>}
                      </TableCell>
                      <TableCell>{u.username}</TableCell>
                      <TableCell>
                        <RoleBadge role={u.role} />
                      </TableCell>
                      <TableCell>
                        <StatusBadge active={u.active} />
                      </TableCell>
                      <TableCell className="hidden tabular-nums md:table-cell">{formatDate(u.createdAt)}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" aria-label={`Actions for ${u.fullName}`}>
                              <MoreHorizontal />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onSelect={() => setFormUser(u)}>
                              <Pencil />
                              Edit
                            </DropdownMenuItem>
                            {!isSelf && (
                              <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  variant={u.active ? 'destructive' : 'default'}
                                  onSelect={() => setStatusUser(u)}
                                >
                                  {u.active ? <PowerOff /> : <Power />}
                                  {u.active ? 'Deactivate' : 'Activate'}
                                </DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <UserFormDialog
        user={formUser?.id ? formUser : undefined}
        open={formUser !== null}
        onOpenChange={(open) => !open && setFormUser(null)}
      />
      <UserStatusDialog user={statusUser} onClose={() => setStatusUser(null)} />
    </>
  )
}
