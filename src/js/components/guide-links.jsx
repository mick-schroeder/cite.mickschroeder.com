import { memo } from "react";
import PropTypes from "prop-types";
import { FormattedMessage, useIntl } from "react-intl";

const links = {
  examples: <FormattedMessage id="zbib.examples" defaultMessage="Examples" />,
  about: <FormattedMessage id="zbib.about" defaultMessage="About" />,
  help: <FormattedMessage id="zbib.help" defaultMessage="Help" />,
  faq: <FormattedMessage id="zbib.faq" defaultMessage="FAQ" />,
};

const linkClass =
  "inline-flex h-10 items-center text-[13px] text-muted-foreground hover:text-foreground";

// The bibliography and guide links below the large breakpoint, where there is
// no sidebar. An open guide has its own tabs, which take this row's place.
const GuideLinks = ({ onBibliographyClick, onPageChange }) => {
  const intl = useIntl();

  const handleClick = (page) => {
    onPageChange(page);
    // This row is gone once the guide opens, so move focus to the guide's tab
    requestAnimationFrame(() =>
      document
        .querySelector("[role=tab][aria-selected=true]")
        ?.focus({ preventScroll: true }),
    );
  };

  return (
    <nav
      aria-label={intl.formatMessage({
        id: "zbib.guide.title",
        defaultMessage: "Guide",
      })}
      className="-mb-px shrink-0 border-b px-3 lg:hidden"
    >
      <ul className="flex flex-wrap gap-x-4">
        <li>
          <button
            type="button"
            className={linkClass}
            onClick={onBibliographyClick}
          >
            <FormattedMessage
              id="zbib.bibliography"
              defaultMessage="Bibliography"
            />
          </button>
        </li>
        {Object.entries(links).map(([page, label]) => (
          <li key={page}>
            <button
              type="button"
              className={linkClass}
              onClick={() => handleClick(page)}
            >
              {label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
};

GuideLinks.propTypes = {
  onBibliographyClick: PropTypes.func.isRequired,
  onPageChange: PropTypes.func.isRequired,
};

export default memo(GuideLinks);
