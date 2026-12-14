import { X } from 'lucide-react'

import { SearchInput } from '@/components/common/SearchInput'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { PAYMENT_METHOD_LABELS } from '@/constants/enums'
import { useUsers } from '@/hooks/queries/useUsers'

const ALL = 'all'

function FilterSelect({ value, onChange, label, allLabel, options, className = 'md:w-40' }) {
  return (
    <Select value={value || ALL} onValueChange={(v) => onChange(v === ALL ? '' : v)}>
      <SelectTrigger className={className} aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>{allLabel}</SelectItem>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

const PAYMENT_OPTIONS = Object.entries(PAYMENT_METHOD_LABELS).map(([value, label]) => ({ value, label }))
const STATUS_OPTIONS = [
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'VOIDED', label: 'Voided' },
]

/**
 * Order list filters. Date range and cashier are admin-only: the backend already limits a
 * cashier to their own sales of today.
 */
export function OrderFilters({ filters, search, onSearchChange, onChange, onClear, isAdmin }) {
  const { data: users = [] } = useUsers({ enabled: isAdmin })
  const cashierOptions = users.map((u) => ({ value: String(u.id), label: u.fullName }))
  const hasFilters = Boolean(
    search || filters.from || filters.to || filters.cashierId || filters.paymentMethod || filters.status,
  )

  return (
    <div className="flex flex-col gap-2 lg:flex-row lg:flex-wrap lg:items-center">
      <SearchInput
        value={search}
        onChange={onSearchChange}
        placeholder="Search by order number"
        className="lg:w-64"
        aria-label="Search orders"
      />

      {isAdmin && (
        <div className="flex items-center gap-2">
          <Input
            type="date"
            value={filters.from}
            max={filters.to || undefined}
            onChange={(e) => onChange({ from: e.target.value })}
            className="w-40"
            aria-label="From date"
          />
          <span className="text-sm text-muted-foreground">to</span>
          <Input
            type="date"
            value={filters.to}
            min={filters.from || undefined}
            onChange={(e) => onChange({ to: e.target.value })}
            className="w-40"
            aria-label="To date"
          />
        </div>
      )}

      {isAdmin && (
        <FilterSelect
          value={filters.cashierId}
          onChange={(cashierId) => onChange({ cashierId })}
          label="Cashier"
          allLabel="All cashiers"
          options={cashierOptions}
          className="lg:w-48"
        />
      )}
      <FilterSelect
        value={filters.paymentMethod}
        onChange={(paymentMethod) => onChange({ paymentMethod })}
        label="Payment method"
        allLabel="All payments"
        options={PAYMENT_OPTIONS}
      />
      <FilterSelect
        value={filters.status}
        onChange={(status) => onChange({ status })}
        label="Status"
        allLabel="All statuses"
        options={STATUS_OPTIONS}
      />

      {hasFilters && (
        <Button type="button" variant="ghost" onClick={onClear}>
          <X />
          Clear filters
        </Button>
      )}
    </div>
  )
}
