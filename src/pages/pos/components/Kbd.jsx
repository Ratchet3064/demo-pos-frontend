import { cn } from '@/lib/utils'

/** A keyboard shortcut hint shown inside a button. */
export function Kbd({ children, inverted }) {
  return (
    <kbd
      className={cn(
        'ml-1 rounded border px-1 font-mono text-[10px] leading-4',
        inverted ? 'border-primary-foreground/40 text-primary-foreground/80' : 'text-muted-foreground',
      )}
    >
      {children}
    </kbd>
  )
}
