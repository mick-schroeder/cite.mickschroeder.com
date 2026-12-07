import { memo } from "react";
import { FormattedMessage, useIntl } from "react-intl";

type NavigationProps = {
  /** After the links: the account button. */
  accessory?: React.ReactNode;
};

// A slim row of text links under the network bar, like the other sites. The
// About and Help pages have the same links, in src/html/header.hbs.
const Navigation = ({ accessory }: NavigationProps) => {
  const intl = useIntl();
  const navLabel = intl.formatMessage({
    id: "zbib.navLabel",
    defaultMessage: "Site Navigation",
  });

  return (
    <div className="flex min-h-[3.25rem] items-center justify-end gap-4 px-4 py-3 sm:px-6">
      <nav aria-label={navLabel}>
        <ul className="flex gap-4 text-sm text-muted-foreground">
          <li>
            <a href="/about" className="hover:text-foreground">
              <FormattedMessage id="zbib.about" defaultMessage="About" />
            </a>
          </li>
          <li>
            <a href="/help" className="hover:text-foreground">
              <FormattedMessage id="zbib.help" defaultMessage="Help" />
            </a>
          </li>
        </ul>
      </nav>
      {accessory}
    </div>
  );
};

export default memo(Navigation);
