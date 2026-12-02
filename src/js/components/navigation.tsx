import { memo } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import {
  BookOpenText,
  ExternalLink,
  HelpCircle,
  Info,
  Lightbulb,
  Menu,
  MessageSquare,
} from "lucide-react";
import { Button as ShadcnButton } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

type NavigationProps = {
  onAboutClick: (ev: React.SyntheticEvent) => void;
  onHelpClick: (ev: React.SyntheticEvent) => void;
  onFaqClick: (ev: React.SyntheticEvent) => void;
  onExamplesClick: (ev: React.SyntheticEvent) => void;
  onAddCitationClick?: (ev: React.SyntheticEvent) => void;
  onBibliographyClick: (ev: React.SyntheticEvent) => void;
  /** Shown beside the menu below the large breakpoint (the account button). */
  accessory?: React.ReactNode;
  /** The cite bar: centred in the bar on large screens, its own row on small ones. */
  children?: React.ReactNode;
};

const externalLinks = [
  { href: "https://www.mickschroeder.com", label: "mickschroeder.com" },
  { href: "https://www.linkedin.com/in/schroedermick/", label: "LinkedIn" },
  {
    href: "https://github.com/mick-schroeder/cite.mickschroeder.com",
    label: "GitHub",
  },
];

const Navigation = ({
  onAboutClick,
  onHelpClick,
  onFaqClick,
  onExamplesClick,
  onBibliographyClick,
  accessory,
  children,
}: NavigationProps) => {
  const intl = useIntl();
  const navLabel = intl.formatMessage({
    id: "zbib.navLabel",
    defaultMessage: "Site Navigation",
  });
  const menuLabel = intl.formatMessage({
    id: "zbib.nav.menu",
    defaultMessage: "Menu",
  });

  return (
    <nav
      className="flex w-full flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2 lg:h-14 lg:flex-nowrap lg:px-4 lg:py-0"
      aria-label={navLabel}
    >
      <a
        href="/"
        className="mr-auto flex min-w-0 shrink-0 items-center gap-2 lg:mr-0"
      >
        <img
          src="/static/images/icon-cite-round.svg"
          className="h-7 w-7 shrink-0"
          alt=""
          aria-hidden="true"
        />
        <span className="truncate text-base font-bold tracking-tight text-foreground">
          <FormattedMessage
            id="zbib.brand"
            defaultMessage="{owner} {product}"
            values={{
              owner: (
                <span className="hidden font-medium text-muted-foreground xl:inline">
                  Mick Schroeder's
                </span>
              ),
              product: (
                <span className="whitespace-nowrap">Citation Generator</span>
              ),
            }}
          />
        </span>
      </a>

      {children && (
        <div className="order-last w-full lg:order-none lg:mx-auto lg:max-w-2xl lg:flex-1">
          {children}
        </div>
      )}

      <div
        className={`flex shrink-0 items-center gap-1 lg:hidden ${children ? "" : "ml-auto"}`}
      >
        {accessory}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <ShadcnButton
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-foreground"
              aria-label={menuLabel}
            >
              <Menu className="size-5" aria-hidden="true" />
            </ShadcnButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuItem onClick={onBibliographyClick}>
              <BookOpenText className="size-4" aria-hidden="true" />
              <FormattedMessage
                id="zbib.bibliography"
                defaultMessage="Bibliography"
              />
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onExamplesClick}>
              <Lightbulb className="size-4" aria-hidden="true" />
              <FormattedMessage id="zbib.examples" defaultMessage="Examples" />
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onAboutClick}>
              <Info className="size-4" aria-hidden="true" />
              <FormattedMessage id="zbib.about" defaultMessage="About" />
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onHelpClick}>
              <HelpCircle className="size-4" aria-hidden="true" />
              <FormattedMessage id="zbib.help" defaultMessage="Help" />
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onFaqClick}>
              <MessageSquare className="size-4" aria-hidden="true" />
              <FormattedMessage id="zbib.faq" defaultMessage="FAQ" />
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            {externalLinks.map(({ href, label }) => (
              <DropdownMenuItem key={href} asChild>
                <a href={href} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="size-4" aria-hidden="true" />
                  {label}
                </a>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </nav>
  );
};

export default memo(Navigation);
