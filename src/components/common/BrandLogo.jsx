import { cn } from '@/lib/utils'

import mojoMark from '@/assets/mojo-mark.png'
import { APP_NAME } from '@/constants/app'

/**
 * The MOJO wordmark: the logo mark stands in for the "M", followed by "OJO".
 * Size it with a font-size class (text-xl, text-4xl…); the mark scales with it.
 * The mark is a CSS mask in the text colour, so it is black in light mode and
 * white in dark mode, with no background behind it.
 */
export function BrandLogo({ className }) {
  return (
    <span
      role="img"
      aria-label={APP_NAME}
      className={cn('inline-flex items-baseline font-black leading-none tracking-tight text-foreground', className)}
    >
      <span
        aria-hidden="true"
        className="inline-block aspect-[514/480] h-[0.98em] bg-current"
        style={{
          maskImage: `url(${mojoMark})`,
          maskSize: 'contain',
          maskRepeat: 'no-repeat',
          maskPosition: 'bottom',
        }}
      />
      <span aria-hidden="true" className="ml-[0.04em]">
        {APP_NAME.slice(1)}
      </span>
    </span>
  )
}
