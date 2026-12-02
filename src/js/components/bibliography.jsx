import cx from "classnames";
import PropTypes from "prop-types";
import { Fragment, useCallback, useRef, useState, memo } from "react";
import copy from "copy-to-clipboard";
import { useIntl, FormattedMessage } from "react-intl";
// Removed web-common Dropdown imports
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

import { isTriggerEvent, pick } from "web-common/utils";
import { useFocusManager } from "web-common/hooks";
import { Button as ShadcnButton } from "./ui/button";
import {
  FileText,
  Quote,
  Copy,
  Check,
  Trash2,
  Grip,
  MoreHorizontal,
  Pencil,
  ArrowUp,
  ArrowDown,
  ChevronsUp,
  ExternalLink,
} from "lucide-react";

import { useDnd } from "../hooks";
import { buildCitationFilename, buildUnpaywallUrl } from "../filename";

const BIB_ITEM = "BIB_ITEM";

const BibliographyItem = memo((props) => {
  const {
    allowReorder,
    copySingleState,
    isDropdownOpen,
    formattedItem,
    isError,
    isFirst,
    isLast,
    isNoteStyle,
    isNumericStyle,
    onCopyCitationDialogOpen,
    onCopySingle,
    onDeleteCitation,
    onDelayedCloseDropdown,
    onEditCitationClick,
    onReorderCitations,
    onSelectCitation,
    onToggleDropdown,
    rawItem,
  } = props;
  const listItemRef = useRef(null);
  const containerRef = useRef(null);
  const { focusNext, focusPrev, receiveBlur, receiveFocus } = useFocusManager(
    listItemRef,
    { targetTabIndex: -3, isFocusable: true, isCarousel: false },
  );
  const intl = useIntl();
  const isCopied =
    copySingleState.copied && copySingleState.citationKey === rawItem.key;
  const [isCopiedFilename, setIsCopiedFilename] = useState(false);
  const copyFilenameResetTimeout = useRef(null);
  const unpaywallUrl = buildUnpaywallUrl(rawItem);

  const onComplete = useCallback(
    (targetNode, above, current) => {
      const targetKey = targetNode.closest("[data-key]").dataset.key;

      onReorderCitations(current.key, targetKey, above);
    },
    [onReorderCitations],
  );

  const handleMoveTop = useCallback(
    (ev) => {
      ev.stopPropagation();
      const srcNode = ev.currentTarget.closest("[data-key]");
      const topNode = srcNode.parentNode.querySelector(
        "[data-key]:first-child",
      );
      onReorderCitations(srcNode.dataset.key, topNode.dataset.key, true);
    },
    [onReorderCitations],
  );

  const handleMoveUp = useCallback(
    (ev) => {
      ev.stopPropagation();
      const srcNode = ev.currentTarget.closest("[data-key]");
      const prevNode = srcNode.previousElementSibling;
      onReorderCitations(srcNode.dataset.key, prevNode.dataset.key, true);
    },
    [onReorderCitations],
  );

  const handleMovedown = useCallback(
    (ev) => {
      ev.stopPropagation();
      const srcNode = ev.currentTarget.closest("[data-key]");
      const nextNode = srcNode.nextElementSibling;
      onReorderCitations(srcNode.dataset.key, nextNode.dataset.key, false);
    },
    [onReorderCitations],
  );

  const handleCopySingleClick = useCallback(
    (ev) => {
      listItemRef.current?.focus();
      ev.stopPropagation();
      ev.preventDefault();
      onDelayedCloseDropdown();
      const key =
        ev.currentTarget.closest?.("[data-key]")?.dataset?.key || rawItem.key;
      onCopySingle(key);
    },
    [onCopySingle, onDelayedCloseDropdown, rawItem.key],
  );

  const handleCopyFilenameSingleClick = useCallback(
    async (ev) => {
      listItemRef.current?.focus();
      ev.stopPropagation();
      ev.preventDefault();
      onDelayedCloseDropdown();

      // Build fallback plain text from rendered HTML
      const container = document.createElement("div");
      container.innerHTML = formattedItem || "";
      const plain = container.textContent || container.innerText || "";

      const filename = buildCitationFilename(rawItem, plain);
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
        if (copyFilenameResetTimeout.current) {
          clearTimeout(copyFilenameResetTimeout.current);
        }
        copyFilenameResetTimeout.current = setTimeout(() => {
          setIsCopiedFilename(false);
          copyFilenameResetTimeout.current = null;
        }, 1000);
      }
    },
    [formattedItem, onDelayedCloseDropdown, rawItem],
  );

  const handleCopyCitationClick = useCallback(
    (ev) => {
      listItemRef.current?.focus();
      ev.stopPropagation();
      ev.preventDefault();
      onDelayedCloseDropdown();
      const key =
        ev.currentTarget.closest?.("[data-key]")?.dataset?.key || rawItem.key;
      onCopyCitationDialogOpen({
        currentTarget: { closest: () => ({ dataset: { key } }) },
        stopPropagation: () => {},
      });
    },
    [onCopyCitationDialogOpen, onDelayedCloseDropdown, rawItem.key],
  );

  const handleEditCitationClick = useCallback(
    (ev) => {
      listItemRef.current?.focus();
      ev.stopPropagation();
      ev.preventDefault();
      const key =
        ev.currentTarget.closest?.("[data-key]")?.dataset?.key || rawItem.key;
      onEditCitationClick({
        currentTarget: { closest: () => ({ dataset: { key } }) },
        stopPropagation: () => {},
        preventDefault: () => {},
      });
    },
    [onEditCitationClick, rawItem.key],
  );

  const handleDeleteCitationClick = useCallback(
    (ev) => {
      const key =
        ev.currentTarget.closest?.("[data-key]")?.dataset?.key || rawItem.key;
      const bibItemEl = listItemRef.current;
      const otherBibItemEl = bibItemEl
        ? bibItemEl.previousElementSibling || bibItemEl.nextElementSibling
        : null;
      onDeleteCitation({
        currentTarget: { closest: () => ({ dataset: { key } }) },
        stopPropagation: () => {},
        preventDefault: () => {},
      });
      if (otherBibItemEl instanceof HTMLElement) {
        otherBibItemEl.focus();
      }
    },
    [onDeleteCitation, rawItem.key],
  );

  const handleOpenUnpaywall = useCallback(
    (ev) => {
      ev.stopPropagation();
      ev.preventDefault();
      onDelayedCloseDropdown();
      if (!unpaywallUrl) return;
      try {
        window.open(unpaywallUrl, "_blank", "noopener,noreferrer");
      } catch (_) {}
    },
    [onDelayedCloseDropdown, unpaywallUrl],
  );

  const handleKeyDown = useCallback(
    (ev) => {
      if (isTriggerEvent(ev)) {
        onSelectCitation(ev);
      } else if (ev.key === "ArrowRight") {
        focusNext(ev, { useCurrentTarget: false });
        ev.stopPropagation();
      } else if (ev.key === "ArrowLeft") {
        focusPrev(ev, { useCurrentTarget: false });
        ev.stopPropagation();
      }
    },
    [focusNext, focusPrev, onSelectCitation],
  );

  const getData = useCallback(
    (ev) => ({ key: ev.currentTarget.closest("[data-key]").dataset.key }),
    [],
  );

  const { onDrag, onHover, onDrop } = useDnd({
    type: BIB_ITEM,
    data: getData,
    ref: containerRef,
    ghostContainerSelector: ".zotero-bib-container",
    midpointOffset: 12,
    onComplete,
  });

  const copyText = isNoteStyle
    ? intl.formatMessage({
        id: "zbib.citation.copyNote",
        defaultMessage: "Copy note",
      })
    : intl.formatMessage({
        id: "zbib.citation.copyInText",
        defaultMessage: "Copy in-text citation",
      });
  const copyEntryLabel = intl.formatMessage({
    id: "zbib.citation.copyEntry",
    defaultMessage: "Copy entry",
  });
  const copiedLabel = intl.formatMessage({
    id: "zbib.citation.copied",
    defaultMessage: "Copied",
  });
  const editHint = intl.formatMessage({
    id: "zbib.citation.clickToEdit",
    defaultMessage: "Click to edit",
  });
  const moreLabel = intl.formatMessage({
    id: "zbib.citation.moreActions",
    defaultMessage: "More actions",
  });

  return (
    <li
      aria-label="Citation"
      key={rawItem.key}
      data-dnd-candidate
      data-key={rawItem.key}
      className={cx("citation-container group", { error: isError })}
      onClick={onSelectCitation}
      tabIndex={-2}
      onKeyDown={handleKeyDown}
      onMouseOver={onHover}
      onMouseOut={onHover}
      onMouseMove={onHover}
      onMouseUp={onDrop}
      ref={listItemRef}
      onFocus={receiveFocus}
      onBlur={receiveBlur}
    >
      <div
        className="citation flex items-start gap-2 border-t px-3 py-3 transition-colors hover:bg-muted/60 group-focus-visible:bg-muted/60 sm:px-4"
        ref={containerRef}
      >
        {allowReorder && (
          <div
            className="entry-grip mt-1 w-4 shrink-0 cursor-grab text-muted-foreground"
            onMouseDown={onDrag}
            onTouchStart={onDrag}
          >
            <Grip className="h-4 w-4" aria-hidden="true" />
          </div>
        )}
        <div
          data-container-key={rawItem.key}
          title={editHint}
          className="csl-entry-container min-w-0 flex-1 cursor-pointer text-[0.95rem] leading-relaxed"
          dangerouslySetInnerHTML={{ __html: formattedItem }}
        />
        <div className="entry-actions flex shrink-0 items-center gap-0.5">
          <ShadcnButton
            variant="ghost"
            size="icon"
            title={copyEntryLabel}
            aria-label={copyEntryLabel}
            disabled={copySingleState.citationKey === rawItem.key}
            className={cx(
              "btn-copy size-8 text-muted-foreground hover:text-foreground disabled:opacity-100",
              { "text-primary hover:text-primary": isCopied },
            )}
            onClick={handleCopySingleClick}
            tabIndex={-3}
          >
            {isCopied ? (
              <Check className="size-4" aria-hidden="true" />
            ) : (
              <Copy className="size-4" aria-hidden="true" />
            )}
          </ShadcnButton>
          <DropdownMenu
            open={isDropdownOpen}
            onOpenChange={() =>
              onToggleDropdown({
                currentTarget: {
                  closest: () => ({ dataset: { key: rawItem.key } }),
                },
                stopPropagation: () => {},
              })
            }
          >
            <DropdownMenuTrigger asChild>
              <ShadcnButton
                variant="ghost"
                size="icon"
                className="btn-icon dropdown-toggle size-8 text-muted-foreground hover:text-foreground data-[state=open]:bg-muted data-[state=open]:text-foreground"
                title={moreLabel}
                aria-label={moreLabel}
                tabIndex={-3}
              >
                <MoreHorizontal className="size-4" aria-hidden="true" />
              </ShadcnButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56" aria-label={moreLabel}>
              <DropdownMenuItem onClick={handleCopySingleClick}>
                {isCopied ? (
                  <Check className="mr-2 size-4 text-primary" aria-hidden="true" />
                ) : (
                  <Copy className="mr-2 size-4" aria-hidden="true" />
                )}
                {isCopied ? copiedLabel : copyEntryLabel}
              </DropdownMenuItem>
              {!isNumericStyle && (
                <DropdownMenuItem onClick={handleCopyCitationClick}>
                  <Quote className="mr-2 size-4" aria-hidden="true" />
                  {copyText}
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={handleCopyFilenameSingleClick}>
                {isCopiedFilename ? (
                  <Check className="mr-2 size-4 text-primary" aria-hidden="true" />
                ) : (
                  <FileText className="mr-2 size-4" aria-hidden="true" />
                )}
                {isCopiedFilename ? (
                  copiedLabel
                ) : (
                  <FormattedMessage
                    id="zbib.citation.copyFilename"
                    defaultMessage="Copy PDF filename"
                  />
                )}
              </DropdownMenuItem>
              {unpaywallUrl && (
                <DropdownMenuItem onClick={handleOpenUnpaywall}>
                  <ExternalLink className="mr-2 size-4" aria-hidden="true" />
                  <FormattedMessage
                    id="zbib.citation.findPdf"
                    defaultMessage="Find PDF"
                  />
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleEditCitationClick}>
                <Pencil className="mr-2 size-4" aria-hidden="true" />
                <FormattedMessage id="zbib.general.edit" defaultMessage="Edit" />
              </DropdownMenuItem>
              {allowReorder && !isFirst && (
                <DropdownMenuItem onClick={handleMoveTop}>
                  <ChevronsUp className="mr-2 size-4" aria-hidden="true" />
                  <FormattedMessage
                    id="zbib.citation.moveToTop"
                    defaultMessage="Move to top"
                  />
                </DropdownMenuItem>
              )}
              {allowReorder && !isFirst && (
                <DropdownMenuItem onClick={handleMoveUp}>
                  <ArrowUp className="mr-2 size-4" aria-hidden="true" />
                  <FormattedMessage
                    id="zbib.citation.moveUp"
                    defaultMessage="Move up"
                  />
                </DropdownMenuItem>
              )}
              {allowReorder && !isLast && (
                <DropdownMenuItem onClick={handleMovedown}>
                  <ArrowDown className="mr-2 size-4" aria-hidden="true" />
                  <FormattedMessage
                    id="zbib.citation.moveDown"
                    defaultMessage="Move down"
                  />
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleDeleteCitationClick}
                className="text-destructive focus:bg-destructive/10 focus:text-destructive"
              >
                <Trash2 className="mr-2 size-4" aria-hidden="true" />
                <FormattedMessage
                  id="zbib.general.delete"
                  defaultMessage="Delete"
                />
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <script type="application/vnd.zotero.data+json">
          {JSON.stringify(rawItem)}
        </script>
      </div>
    </li>
  );
});

BibliographyItem.displayName = "BibliographyItem";

BibliographyItem.propTypes = {
  allowReorder: PropTypes.bool,
  copySingleState: PropTypes.object,
  dropdownsOpen: PropTypes.array,
  formattedItem: PropTypes.string,
  isDropdownOpen: PropTypes.bool,
  isError: PropTypes.bool,
  isFirst: PropTypes.bool,
  isLast: PropTypes.bool,
  isNoteStyle: PropTypes.bool,
  isNumericStyle: PropTypes.bool,
  onCopyCitationDialogOpen: PropTypes.func,
  onCopySingle: PropTypes.func,
  onDelayedCloseDropdown: PropTypes.func,
  onDeleteCitation: PropTypes.func,
  onEditCitationClick: PropTypes.func,
  onReorderCitations: PropTypes.func,
  onSelectCitation: PropTypes.func,
  onToggleDropdown: PropTypes.func,
  rawItem: PropTypes.object,
};

const Bibliography = (props) => {
  const dropdownTimer = useRef(null);
  const [dropdownOpen, setDropdownOpen] = useState(null);
  const listRef = useRef(null);
  const { focusNext, focusPrev, receiveBlur, receiveFocus } =
    useFocusManager(listRef);

  const {
    bibliography,
    bibliographyRendered,
    bibliographyRenderedNodes,
    isReadOnly,
    isSortedStyle,
    onCitationCopyDialogOpen,
    onDeleteEntry,
    onEditorOpen,
    styleHasBibliography,
  } = props;

  const handleSelectCitation = useCallback(
    (ev) => {
      const itemId = ev.currentTarget.closest("[data-key]").dataset.key;
      const selection = window.getSelection();

      // ignore keydown events on buttons
      if (ev.type === "keydown" && ev.currentTarget !== ev.target) {
        return;
      }

      // ignore click event fired when selecting text
      if (ev.type === "click" && selection.toString().length) {
        try {
          if (
            ev.target.closest(".citation") ===
            selection.anchorNode.parentNode.closest(".citation")
          ) {
            return;
          }
        } catch {
          // selection.anchorNode.parentNode might fail, in which case we open the editor
        }
      }
      if (!isReadOnly && itemId && isTriggerEvent(ev)) {
        onEditorOpen(itemId);
      }
    },
    [isReadOnly, onEditorOpen],
  );

  const handleEditCitationClick = useCallback(
    (ev) => {
      ev.stopPropagation();
      ev.preventDefault();
      setDropdownOpen(null);
      const itemId = ev.currentTarget.closest("[data-key]").dataset.key;
      onEditorOpen(itemId);
    },
    [onEditorOpen],
  );

  const handleDeleteCitation = useCallback(
    (ev) => {
      ev.stopPropagation();
      onDeleteEntry(ev.currentTarget.closest("[data-key]").dataset.key);
    },
    [onDeleteEntry],
  );

  const handleToggleDropdown = useCallback(
    (ev) => {
      ev.stopPropagation();
      clearTimeout(dropdownTimer.current);
      const itemId = ev.currentTarget?.closest?.("[data-key]")?.dataset.key;

      if (!itemId) {
        setDropdownOpen(null);
        return;
      }

      const isDropdownOpen = dropdownOpen === itemId;
      setDropdownOpen(isDropdownOpen ? null : itemId);
    },
    [dropdownOpen],
  );

  const handleDelayedCloseDropdown = useCallback(() => {
    clearTimeout(dropdownTimer.current);
    dropdownTimer.current = setTimeout(() => {
      setDropdownOpen(null);
    }, 950);
  }, []);

  const handleCopyCitationDialogOpen = useCallback(
    (ev) => {
      ev.stopPropagation();
      onCitationCopyDialogOpen(
        ev.currentTarget.closest("[data-key]").dataset.key,
      );
    },
    [onCitationCopyDialogOpen],
  );

  const handleListKeyDown = useCallback(
    (ev) => {
      if (ev.key === "ArrowDown") {
        focusNext(ev, { useCurrentTarget: false });
      } else if (ev.key === "ArrowUp") {
        focusPrev(ev, { useCurrentTarget: false });
      }
    },
    [focusNext, focusPrev],
  );

  if (bibliography.items.length === 0) {
    return null;
  }

  return (
    <Fragment>
      {isReadOnly ? (
        <Fragment>
          <div
            suppressHydrationWarning={true}
            className="bibliography read-only"
            dangerouslySetInnerHTML={{ __html: bibliographyRendered }}
          />
          {/* read-only entry ids can be out of line with the entries, so embed every item */}
          {[...bibliography.lookup.values()].map((item) => (
            <script
              suppressHydrationWarning={true}
              key={item.key}
              type="application/vnd.zotero.data+json"
            >
              {JSON.stringify(item)}
            </script>
          ))}
        </Fragment>
      ) : (
        <ul
          aria-label="Bibliography"
          className="bibliography"
          key="bibliography"
          ref={listRef}
          onFocus={receiveFocus}
          onBlur={receiveBlur}
          onKeyDown={handleListKeyDown}
          tabIndex={0}
        >
          {bibliography.items.map((renderedItem, index) => (
            <BibliographyItem
              {...pick(props, [
                "copySingleState",
                "isNoteStyle",
                "isNumericStyle",
                "onCopySingle",
                "onReorderCitations",
              ])}
              isDropdownOpen={dropdownOpen === renderedItem.id}
              formattedItem={
                bibliographyRenderedNodes?.[index]?.innerHTML ||
                renderedItem.value
              }
              key={renderedItem.id}
              onCopyCitationDialogOpen={handleCopyCitationDialogOpen}
              onDeleteCitation={handleDeleteCitation}
              onEditCitationClick={handleEditCitationClick}
              onSelectCitation={handleSelectCitation}
              onToggleDropdown={handleToggleDropdown}
              onDelayedCloseDropdown={handleDelayedCloseDropdown}
              rawItem={bibliography.lookup.get(renderedItem.id)}
              allowReorder={
                (!styleHasBibliography || !isSortedStyle) &&
                bibliography.items.length > 1
              }
              isFirst={index === 0}
              isLast={index === bibliography.items.length - 1}
              isError={bibliographyRenderedNodes?.[index]?.classList.contains(
                "csl-error",
              )}
            />
          ))}
        </ul>
      )}
    </Fragment>
  );
};

Bibliography.propTypes = {
  bibliography: PropTypes.object,
  bibliographyRendered: PropTypes.string,
  bibliographyRenderedNodes: PropTypes.oneOfType([
    PropTypes.array,
    PropTypes.instanceOf(HTMLCollection),
  ]),
  isNoteStyle: PropTypes.bool,
  isNumericStyle: PropTypes.bool,
  isReadOnly: PropTypes.bool,
  isSortedStyle: PropTypes.bool,
  onCitationCopyDialogOpen: PropTypes.func,
  onDeleteEntry: PropTypes.func,
  onEditorOpen: PropTypes.func,
  onReorderCitations: PropTypes.func,
  styleHasBibliography: PropTypes.bool,
};

export default memo(Bibliography);
