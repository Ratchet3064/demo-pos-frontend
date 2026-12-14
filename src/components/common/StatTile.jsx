import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

/** A labelled headline figure, with an optional note under it (e.g. "Margin 15.03%"). */
export function StatTile({ label, children, note, icon: Icon, className }) {
  return (
    <Card className={cn('gap-0', className)}>
      <CardContent>
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm text-muted-foreground">{label}</p>
          {Icon && <Icon className="size-4 text-muted-foreground" aria-hidden />}
        </div>
        <p className="mt-1 text-2xl font-semibold">{children}</p>
        {note && <p className="mt-1 text-xs text-muted-foreground">{note}</p>}
      </CardContent>
    </Card>
  )
}
