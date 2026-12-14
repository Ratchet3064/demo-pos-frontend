import { Badge } from '@/components/ui/badge'

/** Active / Inactive status of a record. */
export function StatusBadge({ active }) {
  return active ? (
    <Badge variant="outline" className="border-emerald-300 bg-emerald-50 text-emerald-800">
      Active
    </Badge>
  ) : (
    <Badge variant="outline" className="text-muted-foreground">
      Inactive
    </Badge>
  )
}
