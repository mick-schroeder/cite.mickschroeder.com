// Links between Mick Schroeder's sites, for each site's footer: the same logo,
// icons and names as the top bar. Static: no state or effects, so it renders
// the same on the server and in the browser.
// Uses only stock Tailwind and shadcn colour classes, so it fits every site.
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
  /** Centre the links, for sites with centred footers. */
  center?: boolean
  className?: string
}

export function SiteNetwork({
  current,
  home,
  label = "Mick Schroeder's sites",
  center = false,
  className = "",
}: Props) {
  return (
    <nav aria-label={label} className={className}>
      <ul
        className={`flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground ${center ? "justify-center" : ""}`}
      >
        {NETWORK.map((site) => {
          const here = current === new URL(site.url).origin
          return (
            <li key={site.url}>
              <a
                href={here && home ? home : site.url}
                aria-current={here ? "page" : undefined}
                className={
                  here
                    ? "group inline-flex min-h-6 items-center gap-1.5 font-medium text-foreground no-underline"
                    : "group inline-flex min-h-6 items-center gap-1.5 no-underline hover:text-foreground focus-visible:text-foreground"
                }
              >
                {site.icon ? (
                  <>
                    <SiteIcon
                      src={site.icon}
                      here={here}
                      dark={site.dark}
                      className="size-4"
                    />
                    {site.name}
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
