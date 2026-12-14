import { useState } from 'react'
import { UserPlus, UserRound, UserSearch, X } from 'lucide-react'

import { CustomerFormDialog } from '@/components/customers/CustomerFormDialog'
import { SearchInput } from '@/components/common/SearchInput'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useCustomers } from '@/hooks/queries/useCustomers'
import { useDebounce } from '@/hooks/useDebounce'
import { formatPhone } from '@/utils/formatPhone'

const toCartCustomer = ({ id, name, phone }) => ({ id, name, phone })

/**
 * Attach a customer to the sale, or leave it as a walk-in sale (spec FR-POS-4). New customers
 * can be added without leaving the POS (FR-CUST-3).
 */
export function CustomerPicker({ customer, onChange, onDialogClose }) {
  const [choosing, setChoosing] = useState(false)
  const [adding, setAdding] = useState(false)

  return (
    <section aria-label="Customer" className="space-y-2">
      <h2 className="text-sm font-medium">Customer</h2>
      <div className="flex items-center gap-2 rounded-md border px-3 py-2">
        <UserRound className="size-4 shrink-0 text-muted-foreground" />
        <div className="min-w-0 flex-1 text-sm">
          {customer ? (
            <>
              <p className="truncate font-medium">{customer.name}</p>
              <p className="text-xs text-muted-foreground tabular-nums">{formatPhone(customer.phone)}</p>
            </>
          ) : (
            <p className="text-muted-foreground">Walk-in Customer</p>
          )}
        </div>
        {customer && (
          <Button variant="ghost" size="icon-sm" onClick={() => onChange(null)} aria-label="Remove customer">
            <X />
          </Button>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" size="sm" onClick={() => setChoosing(true)}>
          <UserSearch />
          Find
        </Button>
        <Button variant="outline" size="sm" onClick={() => setAdding(true)}>
          <UserPlus />
          New
        </Button>
      </div>

      <ChooseCustomerDialog
        open={choosing}
        onOpenChange={(open) => {
          setChoosing(open)
          if (!open) onDialogClose?.()
        }}
        onChoose={(chosen) => {
          onChange(toCartCustomer(chosen))
          setChoosing(false)
          onDialogClose?.()
        }}
      />
      <CustomerFormDialog
        open={adding}
        onOpenChange={(open) => {
          setAdding(open)
          if (!open) onDialogClose?.()
        }}
        onSaved={(saved) => onChange(toCartCustomer(saved))}
      />
    </section>
  )
}

function ChooseCustomerDialog({ open, onOpenChange, onChoose }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Find customer</DialogTitle>
          <DialogDescription>Search by name or phone number.</DialogDescription>
        </DialogHeader>
        {open && <CustomerResults onChoose={onChoose} />}
      </DialogContent>
    </Dialog>
  )
}

function CustomerResults({ onChoose }) {
  const [text, setText] = useState('')
  const search = useDebounce(text.trim(), 250)
  const { data, isPending, isError, error } = useCustomers({ search, size: 8, sort: 'name,asc' })

  return (
    <div className="space-y-3">
      <SearchInput value={text} onChange={setText} placeholder="Name or phone" aria-label="Search customers" autoFocus />
      <ul className="max-h-72 space-y-1 overflow-auto">
        {isPending && <li className="p-2 text-sm text-muted-foreground">Loading…</li>}
        {isError && <li className="p-2 text-sm text-destructive">{error.message}</li>}
        {data?.content.length === 0 && <li className="p-2 text-sm text-muted-foreground">No matching customers.</li>}
        {data?.content.map((customer) => (
          <li key={customer.id}>
            <button
              type="button"
              onClick={() => onChoose(customer)}
              className="flex w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-accent"
            >
              <span className="truncate font-medium">{customer.name}</span>
              <span className="text-muted-foreground tabular-nums">{formatPhone(customer.phone)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
