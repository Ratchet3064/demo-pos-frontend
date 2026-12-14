import { Eye, MoreHorizontal, Pencil, Power, PowerOff } from 'lucide-react'
import { Link } from 'react-router'

import { StatusBadge } from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/utils'
import { formatPhone } from '@/utils/formatPhone'

/** Customer rows. Status and activate/deactivate are admin-only. */
export function CustomerTable({ customers, isAdmin, onEdit, onToggleStatus }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Phone</TableHead>
          <TableHead className="hidden md:table-cell">Email</TableHead>
          <TableHead className="hidden lg:table-cell">Address</TableHead>
          {isAdmin && <TableHead>Status</TableHead>}
          <TableHead className="w-12">
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {customers.map((customer) => (
          <TableRow key={customer.id} className={cn(!customer.active && 'text-muted-foreground')}>
            <TableCell>
              <Link to={`/customers/${customer.id}`} className="font-medium hover:underline">
                {customer.name}
              </Link>
            </TableCell>
            <TableCell className="tabular-nums whitespace-nowrap">{formatPhone(customer.phone)}</TableCell>
            <TableCell className="hidden md:table-cell">{customer.email ?? '—'}</TableCell>
            <TableCell className="hidden max-w-64 truncate lg:table-cell" title={customer.address ?? undefined}>
              {customer.address ?? '—'}
            </TableCell>
            {isAdmin && (
              <TableCell>
                <StatusBadge active={customer.active} />
              </TableCell>
            )}
            <TableCell>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label={`Actions for ${customer.name}`}>
                    <MoreHorizontal />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem asChild>
                    <Link to={`/customers/${customer.id}`}>
                      <Eye />
                      View details
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => onEdit(customer)}>
                    <Pencil />
                    Edit
                  </DropdownMenuItem>
                  {isAdmin && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        variant={customer.active ? 'destructive' : 'default'}
                        onSelect={() => onToggleStatus(customer)}
                      >
                        {customer.active ? <PowerOff /> : <Power />}
                        {customer.active ? 'Deactivate' : 'Activate'}
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
