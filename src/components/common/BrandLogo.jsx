import { cn } from '@/lib/utils'

import mojoMark from '@/assets/mojo-mark.png'
import { APP_NAME } from '@/constants/app'

/**
 * The MOJO logo: the mark on a rounded tile in the theme's primary colours.
 * The mark is a CSS mask, so it follows light and dark mode.
 */
export function BrandLogo({ className }) {
  return (
    <div
      role="img"
      aria-label={`${APP_NAME} logo`}
      className={cn('shrink-0 overflow-hidden rounded-lg bg-primary', className)}
    >
      <div
        className="size-full bg-primary-foreground"
        style={{
          maskImage: `url(${mojoMark})`,
          maskSize: 'contain',
          maskRepeat: 'no-repeat',
          maskPosition: 'center',
        }}
      />
    </div>
  )
}
