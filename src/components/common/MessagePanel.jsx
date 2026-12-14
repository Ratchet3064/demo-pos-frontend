import { Card, CardContent } from '@/components/ui/card'

/** Centred icon + title + text, for empty, error and placeholder states. */
export function MessagePanel({ icon: Icon, title, children, action }) {
  return (
    <Card className="mx-auto max-w-lg">
      <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
        {Icon && (
          <div className="flex size-12 items-center justify-center rounded-full bg-muted">
            <Icon className="size-6 text-muted-foreground" />
          </div>
        )}
        <h2 className="text-lg font-semibold">{title}</h2>
        {children && <div className="text-sm text-muted-foreground">{children}</div>}
        {action && <div className="pt-2">{action}</div>}
      </CardContent>
    </Card>
  )
}
