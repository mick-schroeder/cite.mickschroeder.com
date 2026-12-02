import { memo, useEffect, useRef } from "react";
import PropTypes from "prop-types";
import cx from "classnames";
import { FormattedMessage, useIntl } from "react-intl";
import { X } from "lucide-react";
import { Button as ShadcnButton } from "./ui/button";
import Examples from "./examples";
import { AboutPage, HelpPage } from "./guide-pages";
import Footer from "./footer";
import faqHtml from "../../html/faq.md";
import { GUIDE_PAGES } from "./bibliography-switcher";

const tabs = {
  examples: <FormattedMessage id="zbib.examples" defaultMessage="Examples" />,
  about: <FormattedMessage id="zbib.about" defaultMessage="About" />,
  help: <FormattedMessage id="zbib.help" defaultMessage="Help" />,
  faq: <FormattedMessage id="zbib.faq" defaultMessage="FAQ" />,
};

// The FAQ from src/html/faq.md (also the standalone /faq page), without its
// page title
const faqBody = faqHtml.replace(/<h1[^]*?<\/h1>/, "");

const FaqPage = () => (
  <div
    className="faq prose prose-sm max-w-none dark:prose-invert prose-headings:scroll-mt-4 prose-h2:mt-8 prose-h2:text-xl prose-h3:text-base prose-a:text-primary [&_.anchor-link]:hidden"
    dangerouslySetInnerHTML={{ __html: faqBody }}
  />
);

// Examples, about, help and the FAQ, shown in the detail pane beside the bibliography
const GuidePane = ({ page, anchor, onPageChange, onClose, onGetStartedClick }) => {
  const intl = useIntl();
  const bodyRef = useRef(null);
  const closeLabel = intl.formatMessage({
    id: "zbib.guide.close",
    defaultMessage: "Close guide",
  });

  // Open at the top, or at the section a link asked for
  useEffect(() => {
    const body = bodyRef.current;
    const target = anchor ? body?.querySelector(`#${CSS.escape(anchor)}`) : null;
    if (body && target) {
      body.scrollTo({
        top:
          target.getBoundingClientRect().top -
          body.getBoundingClientRect().top +
          body.scrollTop -
          16,
      });
    } else {
      body?.scrollTo({ top: 0 });
    }
  }, [page, anchor]);

  // Links within the pane ("#general") scroll the pane, not the page
  const handleBodyClick = (ev) => {
    const link = ev.target.closest?.('a[href^="#"]');
    const id = link?.getAttribute("href").slice(1);
    const target = id ? bodyRef.current?.querySelector(`#${CSS.escape(id)}`) : null;
    if (target) {
      ev.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  useEffect(() => {
    const handleKeyDown = (ev) => {
      if (
        ev.key === "Escape" &&
        !ev.defaultPrevented &&
        !document.querySelector("[role=dialog], .modal")
      ) {
        onClose();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex min-h-14 shrink-0 items-center gap-2 border-b bg-background px-3 lg:sticky lg:top-0 lg:z-10">
        <div
          role="tablist"
          aria-label={intl.formatMessage({
            id: "zbib.guide.title",
            defaultMessage: "Guide",
          })}
          className="flex flex-1 gap-1"
        >
          {GUIDE_PAGES.map((name) => (
            <button
              key={name}
              type="button"
              role="tab"
              aria-selected={page === name}
              onClick={() => onPageChange(name)}
              className={cx(
                "rounded-md px-2.5 py-1 text-sm transition-colors",
                page === name
                  ? "bg-muted font-medium text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {tabs[name]}
            </button>
          ))}
        </div>
        <ShadcnButton
          variant="ghost"
          size="icon"
          className="size-8 text-muted-foreground hover:text-foreground"
          onClick={onClose}
          aria-label={closeLabel}
          title={closeLabel}
        >
          <X className="size-4" aria-hidden="true" />
        </ShadcnButton>
      </div>
      <div
        ref={bodyRef}
        role="tabpanel"
        onClick={handleBodyClick}
        className="@container min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-6 sm:px-6"
      >
        {page === "examples" && <Examples />}
        {page === "about" && (
          <>
            <AboutPage />
            <div className="mt-10">
              <Footer />
            </div>
          </>
        )}
        {page === "help" && <HelpPage onGetStartedClick={onGetStartedClick} />}
        {page === "faq" && <FaqPage />}
      </div>
    </div>
  );
};

GuidePane.propTypes = {
  anchor: PropTypes.string,
  onClose: PropTypes.func.isRequired,
  onGetStartedClick: PropTypes.func.isRequired,
  onPageChange: PropTypes.func.isRequired,
  page: PropTypes.oneOf(GUIDE_PAGES).isRequired,
};

export default memo(GuidePane);
