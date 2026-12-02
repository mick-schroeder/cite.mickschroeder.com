// Links between Mick Schroeder's sites, for each site's footer. Static: no
// state or effects, so it renders the same on the server and in the browser.
// Uses only stock Tailwind and shadcn colour classes, so it fits every site.
import { NETWORK } from "./network"

interface Props {
  /** The page's origin, e.g. "https://news.mickschroeder.com": that site is marked as current. */
  current?: string | undefined
  /** The navigation's accessible name, in the page's language. */
  label?: string | undefined
  className?: string
}

export function SiteNetwork({
  current,
  label = "Mick Schroeder's sites",
  className = "",
}: Props) {
  return (
    <nav aria-label={label} className={className}>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {NETWORK.map((site) => {
          const here = current === new URL(site.url).origin
          return (
            <li key={site.url}>
              <a
                href={site.url}
                aria-current={here ? "page" : undefined}
                className={
                  here
                    ? "inline-flex min-h-6 items-center font-medium text-foreground no-underline"
                    : "inline-flex min-h-6 items-center no-underline hover:text-foreground"
                }
              >
                {site.name}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
