// The bar at the top of every Mick Schroeder site: the logo, then each site's
// icon and name, grey until hovered or current. Small screens name only the
// current site, so it stays one row without a menu. Static, and only stock
// Tailwind and shadcn colour classes, like SiteNetwork. The icons are in
// public/site-icons.
import { NETWORK } from "./network"
import { SiteIcon } from "./site-icon"
import { SiteLogo } from "./site-logo"

interface Props {
  /** The page's origin, e.g. "https://news.mickschroeder.com": that site is marked as current. */
  current?: string | undefined
  /** Where the current site's link goes, when not its root (e.g. a translated home page). */
  home?: string | undefined
  /** The navigation's accessible name, in the page's language. */
  label?: string | undefined
  className?: string
}

export function SiteBar({
  current,
  home,
  label = "Mick Schroeder's sites",
  className = "",
}: Props) {
  return (
    <nav aria-label={label} className={`border-b ${className}`}>
      <ul className="flex h-10 items-stretch px-4 text-[13px] sm:px-6">
        {NETWORK.map(({ name, url, icon, dark }) => {
          const here = current === new URL(url).origin
          return (
            <li key={url} className={icon ? "flex" : "mr-1.5 flex shrink-0"}>
              <a
                href={here && home ? home : url}
                aria-current={here ? "true" : undefined}
                className={`group relative flex items-center justify-center gap-1.5 whitespace-nowrap no-underline hover:text-foreground focus-visible:text-foreground focus-visible:-outline-offset-4 ${icon ? "min-w-9 px-1.5 sm:px-[9px]" : "pr-1.5 sm:pr-[9px]"} ${here ? "font-medium text-foreground" : "text-muted-foreground"}`}
              >
                {icon ? (
                  <>
                    <SiteIcon
                      src={icon}
                      here={here}
                      dark={dark}
                      className="size-[18px]"
                    />
                    <span
                      className={
                        here ? "max-[359px]:sr-only" : "max-sm:sr-only"
                      }
                    >
                      {name}
                    </span>
                  </>
                ) : (
                  <SiteLogo className="-ml-1 h-3.5 w-auto" />
                )}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
