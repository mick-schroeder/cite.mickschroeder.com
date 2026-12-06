// A site's icon in the top bar and footer links: grey until its link (the
// nearest "group") is hovered or focused, or always in colour on the site itself.
interface Props {
  src: string
  /** The page is on this site. */
  here: boolean
  /** A dark icon, lightened while grey so it stays readable. */
  dark?: boolean | undefined
  /** Its size, as a Tailwind class. */
  className: string
}

export function SiteIcon({ src, here, dark = false, className }: Props) {
  const grey = `grayscale group-hover:opacity-100 group-hover:brightness-100 group-hover:grayscale-0 group-focus-visible:opacity-100 group-focus-visible:brightness-100 group-focus-visible:grayscale-0 ${dark ? "brightness-125" : "opacity-70"}`
  return (
    <img
      src={src}
      alt=""
      width={18}
      height={18}
      className={`shrink-0 rounded transition ${here ? "" : grey} ${className}`}
    />
  )
}
