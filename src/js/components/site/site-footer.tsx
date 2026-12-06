// The footer every Mick Schroeder site ends with: the site's own lines (its
// children), the links between the sites, then copyright, privacy and source.
// Static, and only stock Tailwind and shadcn colour classes, like SiteNetwork.
import type { ReactNode } from "react"
import { OWNER } from "./network"
import { SiteNetwork } from "./site-network"

interface Props {
  /** The page's origin, marked as current in the site links. */
  current?: string | undefined
  /** Where the current site's link goes, when not its root (e.g. a translated home page). */
  home?: string | undefined
  /** The year the site started, shown as "2021–2026". */
  since?: number
  /** The privacy policy; the one on mickschroeder.com, which covers every site, by default. */
  privacy?: string
  /** The terms of use; the shared ones on mickschroeder.com by default. */
  terms?: string
  /** This site's source code. */
  code?: string
  /** Text in the page's language; English by default. */
  labels?: {
    network?: string
    privacy?: string
    terms?: string
    code?: string
  }
  /** Centre everything, for sites with centred footers. */
  center?: boolean
  className?: string
  /** The site's own footer lines, above the shared ones. */
  children?: ReactNode
}

const link =
  "inline-flex min-h-6 items-center no-underline hover:text-foreground"

export function SiteFooter({
  current,
  home,
  since,
  privacy = OWNER.privacy,
  terms = OWNER.terms,
  code,
  labels = {},
  center = false,
  className = "",
  children,
}: Props) {
  const year = new Date().getFullYear()
  const years = since && since < year ? `${since}–${year}` : `${year}`
  return (
    <footer
      className={`flex flex-col gap-4 border-t py-8 text-xs text-muted-foreground ${center ? "items-center text-center" : ""} ${className}`}
    >
      {children}
      <SiteNetwork
        current={current}
        home={home}
        label={labels.network}
        center={center}
      />
      <p
        className={`flex flex-wrap items-center gap-x-4 gap-y-1 ${center ? "justify-center" : ""}`}
      >
        <span>
          © {years}{" "}
          <a href={OWNER.url} className={link}>
            {OWNER.name}
          </a>
        </span>
        <a href={privacy} className={link}>
          {labels.privacy ?? "Privacy policy"}
        </a>
        <a href={terms} className={link}>
          {labels.terms ?? "Terms of use"}
        </a>
        {code && (
          <a href={code} className={link}>
            {labels.code ?? "Source code"}
          </a>
        )}
      </p>
    </footer>
  )
}
