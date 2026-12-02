import { Fragment, useCallback, useEffect, useRef, useState, memo } from "react";
import PropTypes from "prop-types";
import { useIntl, FormattedMessage } from "react-intl";
import { Button as ShadcnButton } from "./ui/button";
import { Loader2, X, Search } from "lucide-react";
import Input from "./form/input";
import { usePrevious } from "web-common/hooks";
import { Quote, FilePenLine } from "lucide-react";

const canCancel = typeof AbortController === "function";

const CiteTools = ({
  identifier,
  isTranslating,
  onEditorOpen,
  onTranslationCancel,
  onTranslationRequest,
}) => {
  const inputRef = useRef(null);
  const [entry, setEntry] = useState(identifier);
  const prevIdentifier = usePrevious(identifier);
  const wasTranslating = usePrevious(isTranslating);
  const intl = useIntl();
  const prompt = intl.formatMessage({
    id: "zbib.citePrompt",
    defaultMessage: "Paste a URL, DOI, PMID, ISBN, arXiv ID, or title",
  });
  const sectionLabel = intl.formatMessage({
    id: "zbib.addCitation",
    defaultMessage: "Add citation",
  });

  const manualLabel = intl.formatMessage({
    id: "zbib.manualEntry",
    defaultMessage: "Manual entry",
  });
  const citeHint = intl.formatMessage({
    id: "zbib.citeHint",
    defaultMessage:
      "Press Enter to cite. Paste several identifiers at once to add them all.",
  });
  const shortcutHint = intl.formatMessage({
    id: "zbib.citeShortcut",
    defaultMessage: "Press / to jump here",
  });

  const handleChange = useCallback((newValue) => {
    setEntry(newValue);
  }, []);

  const handleCiteOrCancel = useCallback(() => {
    if (isTranslating) {
      onTranslationCancel();
    } else if (entry.length > 0 && !isTranslating) {
      onTranslationRequest(entry);
    }
  }, [entry, isTranslating, onTranslationCancel, onTranslationRequest]);

  const handlePaste = useCallback(
    (ev) => {
      const clipboardData = ev.clipboardData || window.clipboardData;
      const pastedData = clipboardData.getData("Text");
      const isMultiLineData =
        pastedData.split("\n").filter((line) => line.trim().length > 0).length >
        1;

      if (!isMultiLineData) {
        return;
      }

      ev.preventDefault();
      setEntry(pastedData);
      onTranslationRequest(pastedData, null, false, true);
    },
    [onTranslationRequest],
  );

  useEffect(() => {
    if (
      typeof prevIdentifier !== "undefined" &&
      identifier !== prevIdentifier
    ) {
      setEntry(identifier);
    }
  }, [identifier, prevIdentifier]);

  useEffect(() => {
    if (wasTranslating && !isTranslating) {
      inputRef.current?.focus();
    }
  }, [isTranslating, wasTranslating]);


  // "/" focuses the cite box from anywhere, like a search field in an app
  useEffect(() => {
    const handleKeyDown = (ev) => {
      if (ev.key !== "/" || ev.metaKey || ev.ctrlKey || ev.altKey) {
        return;
      }
      const target = ev.target;
      if (
        target.closest?.("input, textarea, select, [contenteditable=true]") ||
        document.querySelector("[role=dialog][aria-modal=true]:not([inert])")
      ) {
        return;
      }
      ev.preventDefault();
      inputRef.current?.focus();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <section id="section-cite" aria-label={sectionLabel} className="w-full">
      <div className="flex h-11 items-center gap-1 rounded-lg border bg-muted/50 pl-3 pr-1 transition-colors focus-within:border-primary/50 focus-within:bg-background focus-within:ring-2 focus-within:ring-primary/30">
        <Search
          className="size-4 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1">
          <Input
            aria-label={prompt}
            autoFocus
            className="id-input h-9 w-full border-0 bg-transparent px-2 text-base shadow-none focus-visible:!outline-none focus-visible:ring-0 dark:bg-transparent md:text-sm"
            inputGroupClassName="flex items-center gap-2"
            isReadOnly={isTranslating}
            onBlur={() => true /* do not commit on blur */}
            onChange={handleChange}
            onCommit={handleCiteOrCancel}
            onPaste={handlePaste}
            placeholder={prompt}
            ref={inputRef}
            tabIndex={0}
            type="search"
            value={entry}
          />
        </div>
        {!entry && !isTranslating && (
          <kbd
            className="pointer-events-none mr-1 hidden h-5 select-none items-center rounded border bg-background px-1.5 font-mono text-[11px] text-muted-foreground lg:inline-flex"
            title={shortcutHint}
          >
            /
          </kbd>
        )}
        <ShadcnButton
          variant="ghost"
          size="icon"
          className="size-9 shrink-0 text-muted-foreground hover:text-foreground"
          onClick={onEditorOpen}
          aria-label={manualLabel}
          title={manualLabel}
        >
          <FilePenLine className="size-4" aria-hidden="true" />
        </ShadcnButton>
        <ShadcnButton
          variant={isTranslating && canCancel ? "outline" : "default"}
          className="h-9 shrink-0 gap-2 px-4"
          onClick={handleCiteOrCancel}
          aria-busy={isTranslating}
          title={citeHint}
        >
          {isTranslating ? (
            canCancel ? (
              <Fragment>
                <X className="size-4" aria-hidden="true" />
                <FormattedMessage
                  id="zbib.general.cancel"
                  defaultMessage="Cancel"
                />
              </Fragment>
            ) : (
              <Fragment>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                <FormattedMessage id="zbib.general.cite" defaultMessage="Cite" />
              </Fragment>
            )
          ) : (
            <Fragment>
              <Quote className="size-4" aria-hidden="true" />
              <FormattedMessage id="zbib.general.cite" defaultMessage="Cite" />
            </Fragment>
          )}
        </ShadcnButton>
      </div>
    </section>
  );
};

CiteTools.propTypes = {
  identifier: PropTypes.string,
  isTranslating: PropTypes.bool,
  onEditorOpen: PropTypes.func.isRequired,
  onTranslationCancel: PropTypes.func.isRequired,
  onTranslationRequest: PropTypes.func.isRequired,
};

export default memo(CiteTools);
