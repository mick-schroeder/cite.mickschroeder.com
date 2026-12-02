import {
  Fragment,
  memo,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import PropTypes from "prop-types";
import { Button as ShadcnButton } from "./ui/button";
import { formatBib, formatFallback } from "web-common/cite";
import { FormattedMessage, useIntl } from "react-intl";
import { useFocusManager } from "web-common/hooks";
import copy from "copy-to-clipboard";
import { minimizeCitationMarkup } from "../utils/minimizeCitationMarkup";
import {
  FileText,
  X,
  Trash,
  SquarePen,
  Copy,
  Check,
  ExternalLink,
  BookOpenCheck,
} from "lucide-react";
import { buildCitationFilename, buildUnpaywallUrl } from "../filename";

const Review = ({
  isTranslating,
  itemUnderReview,
  onReviewEdit,
  onReviewDelete,
  onReviewDismiss,
  styleHasBibliography,
}) => {
  const { bibliographyItems, bibliographyMeta } = itemUnderReview || {};
  const id = useId();
  const intl = useIntl();
  const closeLabel = intl.formatMessage({
    id: "zbib.general.close",
    defaultMessage: "Close",
  });
  const toolbarLabel = intl.formatMessage({
    id: "zbib.review.actions",
    defaultMessage: "Citation actions",
  });
  const html = itemUnderReview
    ? styleHasBibliography
      ? formatBib(bibliographyItems, bibliographyMeta)
      : formatFallback(bibliographyItems)
    : "";
  const toolbarRef = useRef(null);
  const copyResetTimeout = useRef(null);
  const [isCopied, setIsCopied] = useState(false);
  const [isCopiedFilename, setIsCopiedFilename] = useState(false);

  const { focusNext, focusPrev, receiveFocus, receiveBlur } =
    useFocusManager(toolbarRef);

  const handleKeyDown = useCallback(
    (ev) => {
      if (ev.key == "ArrowLeft") {
        focusPrev(ev, { useCurrentTarget: false });
      } else if (ev.key == "ArrowRight") {
        focusNext(ev, { useCurrentTarget: false });
      }
    },
    [focusNext, focusPrev],
  );

  const resetFocus = useCallback(() => {
    document.querySelector(".id-input").focus();
  }, []);

  const handleReviewDismiss = useCallback(
    (ev) => {
      resetFocus();
      onReviewDismiss(ev);
    },
    [onReviewDismiss, resetFocus],
  );

  const handleReviewDelete = useCallback(
    (ev) => {
      resetFocus();
      onReviewDelete(ev);
    },
    [onReviewDelete, resetFocus],
  );

  const handleReviewEdit = useCallback(
    (ev) => {
      resetFocus();
      onReviewEdit(ev);
    },
    [onReviewEdit, resetFocus],
  );

  const stripHtml = useCallback((markup) => {
    const container = document.createElement("div");
    container.innerHTML = markup;
    return container.textContent || container.innerText || "";
  }, []);

  const plainCitation = useMemo(
    () => (html ? stripHtml(html) : ""),
    [html, stripHtml],
  );

  const filename = useMemo(() => {
    if (!itemUnderReview?.item) {
      return "";
    }
    return buildCitationFilename(itemUnderReview.item, plainCitation);
  }, [itemUnderReview, plainCitation]);

  const unpaywallUrl = useMemo(() => {
    if (!itemUnderReview?.item) return null;
    return buildUnpaywallUrl(itemUnderReview.item);
  }, [itemUnderReview]);

  const handleReviewCopyCitation = useCallback(async () => {
    if (!html) {
      return;
    }

    const minimized = minimizeCitationMarkup(html);
    const htmlToCopy = minimized.html || html;
    const plain = minimized.text || plainCitation;
    const copyParts = [{ mime: "text/plain", data: plain }];
    if (minimized.rtf) {
      copyParts.push({ mime: "text/rtf", data: minimized.rtf });
    }
    if (htmlToCopy) {
      copyParts.push({ mime: "text/html", data: htmlToCopy });
    }

    let copied = false;

    if (
      typeof navigator !== "undefined" &&
      navigator.clipboard?.write &&
      typeof window !== "undefined" &&
      window.ClipboardItem
    ) {
      try {
        const clipboardItem = new window.ClipboardItem(
          Object.fromEntries(
            copyParts.map(({ mime, data }) => [
              mime,
              new Blob([data], { type: mime }),
            ]),
          ),
        );
        await navigator.clipboard.write([clipboardItem]);
        copied = true;
      } catch (_) {
        copied = false;
      }
    }

    if (!copied) {
      copied = copy(plain);
    }

    if (copied) {
      setIsCopied(true);
      if (copyResetTimeout.current) {
        clearTimeout(copyResetTimeout.current);
      }
      copyResetTimeout.current = setTimeout(() => {
        setIsCopied(false);
        setIsCopiedFilename(false);
        copyResetTimeout.current = null;
      }, 1500);
      resetFocus();
    }
  }, [html, minimizeCitationMarkup, plainCitation, resetFocus]);

  const handleReviewCopyFilenameCitation = useCallback(async () => {
    if (!filename) {
      return;
    }

    let copied = false;

    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(filename);
        copied = true;
      } catch (_) {
        copied = false;
      }
    }

    if (!copied) {
      copied = copy(filename);
    }

    if (copied) {
      setIsCopiedFilename(true);
      if (copyResetTimeout.current) {
        clearTimeout(copyResetTimeout.current);
      }
      copyResetTimeout.current = setTimeout(() => {
        setIsCopied(false);
        setIsCopiedFilename(false);
        copyResetTimeout.current = null;
      }, 1500);
      resetFocus();
    }
  }, [filename, resetFocus]);

  const handleOpenUnpaywall = useCallback(() => {
    if (!unpaywallUrl) return;
    try {
      window.open(unpaywallUrl, "_blank", "noopener,noreferrer");
    } catch (_) {}
  }, [unpaywallUrl]);

  useEffect(() => {
    setIsCopied(false);
    setIsCopiedFilename(false);
    if (copyResetTimeout.current) {
      clearTimeout(copyResetTimeout.current);
      copyResetTimeout.current = null;
    }
  }, [itemUnderReview]);

  useEffect(
    () => () => {
      if (copyResetTimeout.current) {
        clearTimeout(copyResetTimeout.current);
      }
      setIsCopied(false);
      setIsCopiedFilename(false);
    },
    [],
  );

  return (
    <section
      aria-labelledby={id}
      aria-busy={isTranslating}
      className="rounded-xl border bg-card shadow-sm"
    >
      <div className="flex items-center gap-2 border-b px-4 py-2.5">
        <BookOpenCheck className="size-4 text-primary" aria-hidden="true" />
        <h2 id={id} className="text-sm font-semibold">
          {isTranslating ? (
            <FormattedMessage
              id="zbib.review.lookingUp"
              defaultMessage="Looking it up…"
            />
          ) : (
            <FormattedMessage id="zbib.review.title" defaultMessage="Result" />
          )}
        </h2>
        {!isTranslating && (
          <ShadcnButton
            variant="ghost"
            size="icon"
            className="ml-auto size-7 text-muted-foreground hover:text-foreground"
            onClick={handleReviewDismiss}
            aria-label={closeLabel}
            title={closeLabel}
          >
            <X className="size-4" aria-hidden="true" />
          </ShadcnButton>
        )}
      </div>
      {isTranslating ? (
        <div className="space-y-3 p-4" aria-hidden="true">
          <div className="h-4 w-11/12 animate-pulse rounded bg-muted" />
          <div className="h-4 w-9/12 animate-pulse rounded bg-muted" />
          <div className="h-4 w-10/12 animate-pulse rounded bg-muted" />
          <div className="mt-4 h-9 w-36 animate-pulse rounded-md bg-muted" />
        </div>
      ) : (
        <Fragment>
          <div className="space-y-4 p-4">
            <div
              className="review-citation text-[0.95rem] leading-relaxed"
              dangerouslySetInnerHTML={{ __html: html }}
            />
            {filename && (
              <div className="flex items-start gap-2 rounded-md bg-muted/60 px-3 py-2 text-sm">
                <FileText
                  className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1 break-words font-mono text-xs leading-5">
                  {filename}
                </span>
              </div>
            )}
          </div>
          <div
            className="flex flex-wrap items-center gap-2 border-t px-4 py-3"
            role="toolbar"
            aria-label={toolbarLabel}
            tabIndex={0}
            ref={toolbarRef}
            onKeyDown={handleKeyDown}
            onFocus={receiveFocus}
            onBlur={receiveBlur}
          >
            <ShadcnButton
              tabIndex={-2}
              type="button"
              onClick={handleReviewCopyCitation}
              aria-live="polite"
              className="gap-2"
            >
              {isCopied ? (
                <Check className="size-4" aria-hidden="true" />
              ) : (
                <Copy className="size-4" aria-hidden="true" />
              )}
              {isCopied ? (
                <FormattedMessage
                  id="zbib.review.copiedCitation"
                  defaultMessage="Copied"
                />
              ) : (
                <FormattedMessage
                  id="zbib.review.copyCitation"
                  defaultMessage="Copy citation"
                />
              )}
            </ShadcnButton>
            <ShadcnButton
              tabIndex={-2}
              type="button"
              variant="outline"
              onClick={handleReviewCopyFilenameCitation}
              aria-live="polite"
              className="gap-2"
            >
              {isCopiedFilename ? (
                <Check className="size-4" aria-hidden="true" />
              ) : (
                <FileText className="size-4" aria-hidden="true" />
              )}
              {isCopiedFilename ? (
                <FormattedMessage
                  id="zbib.review.copiedFilename"
                  defaultMessage="Copied"
                />
              ) : (
                <FormattedMessage
                  id="zbib.review.copyFilename"
                  defaultMessage="Copy filename"
                />
              )}
            </ShadcnButton>
            {unpaywallUrl && (
              <ShadcnButton
                tabIndex={-2}
                type="button"
                variant="outline"
                onClick={handleOpenUnpaywall}
                className="gap-2"
              >
                <ExternalLink className="size-4" aria-hidden="true" />
                <FormattedMessage
                  id="zbib.review.unpaywallPdf"
                  defaultMessage="Find PDF"
                />
              </ShadcnButton>
            )}
            <div className="ml-auto flex gap-1">
              <ShadcnButton
                tabIndex={-2}
                variant="ghost"
                size="sm"
                onClick={handleReviewEdit}
                className="gap-1.5 text-muted-foreground hover:text-foreground"
              >
                <SquarePen className="size-4" aria-hidden="true" />
                <FormattedMessage id="zbib.general.edit" defaultMessage="Edit" />
              </ShadcnButton>
              <ShadcnButton
                tabIndex={-2}
                variant="ghost"
                size="sm"
                onClick={handleReviewDelete}
                className="gap-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash className="size-4" aria-hidden="true" />
                <FormattedMessage
                  id="zbib.review.remove"
                  defaultMessage="Remove"
                />
              </ShadcnButton>
            </div>
          </div>
        </Fragment>
      )}
    </section>
  );
};

Review.propTypes = {
  isTranslating: PropTypes.bool,
  itemUnderReview: PropTypes.object,
  onReviewDelete: PropTypes.func.isRequired,
  onReviewDismiss: PropTypes.func.isRequired,
  onReviewEdit: PropTypes.func.isRequired,
  styleHasBibliography: PropTypes.bool,
};

export default memo(Review);
