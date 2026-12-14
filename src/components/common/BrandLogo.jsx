import '@fontsource/fredoka/latin-700.css'

import { cn } from '@/lib/utils'

import mojoMark from '@/assets/mojo-mark.png'
import { APP_NAME } from '@/constants/app'

/**
 * The MOJO wordmark: the logo mark stands in for the "M", followed by "OJO".
 * Size it with a font-size class (text-3xl, text-6xl…): the mark is 1em tall
 * and "OJO" is set smaller, resting on the mark's right foot, in Fredoka Bold,
 * whose rounded terminals match the mark.
 * The mark is a CSS mask in the text colour, so it is black in light mode and
 * white in dark mode, with no background behind it.
 */
export function BrandLogo({ className }) {
  return (
    <span
      role="img"
      aria-label={APP_NAME}
      className={cn('inline-flex items-baseline leading-none text-foreground', className)}
    >
      <span
        aria-hidden="true"
        className="inline-block aspect-[514/480] h-[1em] bg-current"
        style={{
          maskImage: `url(${mojoMark})`,
          maskSize: 'contain',
          maskRepeat: 'no-repeat',
          maskPosition: 'bottom',
        }}
      />
      {/* The mark leans: its right foot ends ~0.2em above its lowest point, so
          "OJO" is lifted to sit on that foot (0.2em ÷ 0.62 ≈ 0.32 of its own em). */}
      <span
        aria-hidden="true"
        className="relative -top-[0.32em] ml-[0.06em] font-[Fredoka] text-[0.62em] font-bold tracking-[0.02em]"
      >
        {APP_NAME.slice(1)}
      </span>
    </span>
  )
}
