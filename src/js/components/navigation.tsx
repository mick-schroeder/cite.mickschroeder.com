import { memo } from "react";
import { useIntl } from "react-intl";

type NavigationProps = {
  /** The links at the right: help and the account button. */
  accessory?: React.ReactNode;
};

// A slim row of text links under the network bar, like the other sites
const Navigation = ({ accessory }: NavigationProps) => {
  const intl = useIntl();
  const navLabel = intl.formatMessage({
    id: "zbib.navLabel",
    defaultMessage: "Site Navigation",
  });

  return (
    <nav
      className="flex min-h-[3.25rem] items-center justify-end gap-4 px-4 py-3 sm:px-6"
      aria-label={navLabel}
    >
      {accessory}
    </nav>
  );
};

export default memo(Navigation);
