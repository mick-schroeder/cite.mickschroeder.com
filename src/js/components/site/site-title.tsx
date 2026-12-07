// The large title every Mick Schroeder site opens with: whose it is, in the site's
// accent colour, the site's name, then a line about it. One size and place on every site, so nothing jumps
// between them; 11.5vw keeps the longest name, Citation Generator, on one line.
// Static, and only stock Tailwind and shadcn colour classes, like SiteNetwork.
import type { ReactNode } from "react"

interface Props {
  /** The line above the name, in the page's language; null for none. */
  owner?: string | null
  title: ReactNode
  description: ReactNode
  /** The heading's id, for aria-labelledby. */
  id?: string
}

export function SiteTitle({
  owner = "Mick Schroeder’s",
  title,
  description,
  id,
}: Props) {
  return (
    <div className="pt-8 sm:pt-12">
      <h1
        id={id}
        className="text-[clamp(3.25rem,11.5vw,11rem)] leading-[0.82] font-extrabold tracking-[-0.055em]"
      >
        {owner && (
          <>
            <span className="mb-[0.3em] block text-[clamp(1.5rem,4vw,3.25rem)] leading-none font-bold tracking-[-0.03em] text-primary">
              {owner}
            </span>{" "}
          </>
        )}
        {title}
      </h1>
      <p className="mt-6 max-w-4xl text-xl font-medium text-balance text-muted-foreground sm:text-2xl">
        {description}
      </p>
    </div>
  )
}
