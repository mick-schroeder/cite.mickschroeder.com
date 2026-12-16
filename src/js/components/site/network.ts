// Mick Schroeder's sites, for the top bar and footer links between them. Each site keeps
// its own copy; privacy and terms are the shared pages on www.mickschroeder.com.

export const OWNER = {
  name: "Mick Schroeder, LLC",
  url: "https://www.mickschroeder.com/",
  support: "support@mickschroeder.com",
  privacy: "https://www.mickschroeder.com/privacy-policy/",
  terms: "https://www.mickschroeder.com/terms/",
}

interface Site {
  name: string
  url: string
  /** The main site has none: it shows the logo instead. */
  icon?: string
  /** A dark icon, lightened while grey so it stays readable. */
  dark?: boolean
}

/** Every site, in the order the top bar and footer show them. */
export const NETWORK: Site[] = [
  { name: "mick schroeder", url: "https://www.mickschroeder.com/" },
  {
    name: "news",
    url: "https://news.mickschroeder.com/",
    icon: "/site-icons/news.svg",
  },
  {
    name: "movies",
    url: "https://movies.mickschroeder.com/",
    icon: "/site-icons/movies.svg",
  },
  {
    name: "cite",
    url: "https://cite.mickschroeder.com/",
    icon: "/site-icons/cite.svg",
  },
  {
    name: "potato game",
    url: "https://potatogame.mickschroeder.com/",
    icon: "/site-icons/potatogame.svg",
    dark: true,
  },
  {
    name: "cascade7",
    url: "https://cascade7.mickschroeder.com/",
    icon: "/site-icons/cascade7.svg",
  },
]
