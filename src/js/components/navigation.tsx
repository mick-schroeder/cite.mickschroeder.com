import { memo } from "react";
import { FormattedMessage, useIntl } from "react-intl";

type NavigationProps = {
  /** Shown at the right below the large breakpoint (the account button). */
  accessory?: React.ReactNode;
  /** The cite bar: centred in the bar on large screens, its own row on small ones. */
  children?: React.ReactNode;
};

const Navigation = ({ accessory, children }: NavigationProps) => {
  const intl = useIntl();
  const navLabel = intl.formatMessage({
    id: "zbib.navLabel",
    defaultMessage: "Site Navigation",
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
      </div>
    </nav>
  );
};

export default memo(Navigation);
