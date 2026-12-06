import {
  memo,
  useCallback,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import PropTypes from "prop-types";
import cx from "classnames";
import { FormattedMessage, useIntl } from "react-intl";
import { Check, ChevronDown, Copy, Pencil, Plus, Trash2 } from "lucide-react";
import { Button as ShadcnButton } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import Confirmation from "./confirmation";
import {
  createBibliography,
  deleteBibliography,
  duplicateBibliography,
  getVersion,
  listBibliographies,
  renameBibliography,
  setActiveBibliography,
  subscribe,
} from "../bibliographies";

export const GUIDE_PAGES = ["help", "about"];

export const EXTERNAL_LINKS = [
  { href: "https://www.mickschroeder.com", label: "mickschroeder.com" },
  { href: "https://www.linkedin.com/in/schroedermick/", label: "LinkedIn" },
  {
    href: "https://github.com/mick-schroeder/cite.mickschroeder.com",
    label: "GitHub",
  },
];

const nameOf = (b, labels) => b.title || labels.untitled;

// The list of local bibliographies, with the open one's live title and count
// (those change while it is open, before anything else hears about it)
const useBibliographies = (activeTitle, activeCount) => {
  const version = useSyncExternalStore(subscribe, getVersion);
  return useMemo(
    () =>
      listBibliographies().map((b) => {
        return b.isActive
          ? {
              ...b,
              title: activeTitle ?? b.title,
              count: activeCount ?? b.count,
            }
          : b;
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [version, activeTitle, activeCount],
  );
};

const useBibliographyActions = ({ citationStyle, onRenameActive, labels }) => {
  const [pendingDelete, setPendingDelete] = useState(null);

  const open = useCallback((id) => setActiveBibliography(id), []);

  // New bibliographies are numbered ("Untitled bibliography 2"), taking the
  // lowest number not already in use, so they can be told apart
  const handleNew = useCallback(() => {
    const titles = new Set(listBibliographies().map((b) => b.title));
    let number = 1;
    while (titles.has(labels.untitledNumbered(number))) {
      number++;
    }
    const id = createBibliography({
      title: labels.untitledNumbered(number),
      citationStyle,
      editTitle: true,
    });
    open(id);
  }, [citationStyle, labels, open]);

  const handleRename = useCallback(
    (bibliography, title) => {
      const trimmed = title.trim();
      if (trimmed === bibliography.title) {
        return;
      }
      if (bibliography.isActive && onRenameActive) {
        onRenameActive(trimmed);
      } else {
        renameBibliography(bibliography.id, trimmed);
      }
    },
    [onRenameActive],
  );

  const handleDuplicate = useCallback(
    (bibliography) => {
      const id = duplicateBibliography(
        bibliography.id,
        labels.copyOf(nameOf(bibliography, labels)),
      );
      open(id);
    },
    [labels, open],
  );

  const handleConfirmDelete = useCallback(() => {
    if (pendingDelete) {
      deleteBibliography(pendingDelete.id);
    }
    setPendingDelete(null);
  }, [pendingDelete]);

  const handleCancelDelete = useCallback(() => setPendingDelete(null), []);

  return {
    open,
    pendingDelete,
    setPendingDelete,
    handleNew,
    handleRename,
    handleDuplicate,
    handleConfirmDelete,
    handleCancelDelete,
  };
};

const useLabels = () => {
  const intl = useIntl();
  return useMemo(
    () => ({
      untitled: intl.formatMessage({
        id: "zbib.bibliographies.untitled",
        defaultMessage: "Untitled bibliography",
      }),
      untitledNumbered: (number) =>
        intl.formatMessage(
          {
            id: "zbib.bibliographies.untitledNumbered",
            defaultMessage: "Untitled bibliography {number}",
          },
          { number },
        ),
      newLabel: intl.formatMessage({
        id: "zbib.bibliographies.new",
        defaultMessage: "New bibliography",
      }),
      listLabel: intl.formatMessage({
        id: "zbib.bibliographies.title",
        defaultMessage: "Bibliographies",
      }),
      sidebarLabel: intl.formatMessage({
        id: "zbib.sidebar.label",
        defaultMessage: "Sidebar",
      }),
      optionsLabel: intl.formatMessage({
        id: "zbib.bibliographies.options",
        defaultMessage: "Bibliography options",
      }),
      switchLabel: intl.formatMessage({
        id: "zbib.bibliographies.switch",
        defaultMessage: "Switch bibliography",
      }),
      filterLabel: intl.formatMessage({
        id: "zbib.bibliographies.filter",
        defaultMessage: "Find a bibliography",
      }),
      renameLabel: intl.formatMessage({
        id: "zbib.bibliographies.renameLabel",
        defaultMessage: "Bibliography name",
      }),
      noMatches: intl.formatMessage({
        id: "zbib.bibliographies.noMatches",
        defaultMessage: "No bibliographies match",
      }),
      deleteTitle: intl.formatMessage({
        id: "zbib.bibliographies.deleteTitle",
        defaultMessage: "Delete this bibliography?",
      }),
      deleteConfirm: intl.formatMessage({
        id: "zbib.bibliographies.deleteConfirm",
        defaultMessage: "Delete",
      }),
      guideLabel: intl.formatMessage({
        id: "zbib.guide.title",
        defaultMessage: "Guide",
      }),
      copyOf: (title) =>
        intl.formatMessage(
          {
            id: "zbib.bibliographies.copyOf",
            defaultMessage: "{title} (copy)",
          },
          { title },
        ),
    }),
    [intl],
  );
};

const DeleteConfirmation = ({ pendingDelete, labels, onConfirm, onCancel }) => (
  <Confirmation
    isOpen={pendingDelete !== null}
    onConfirm={onConfirm}
    onCancel={onCancel}
    title={labels.deleteTitle}
    confirmLabel={labels.deleteConfirm}
  >
    <p>
      <FormattedMessage
        id="zbib.bibliographies.deletePrompt"
        defaultMessage="“{title}” and its {count, plural, one {# entry} other {# entries}} will be removed from this browser. This can’t be undone."
        values={{
          title: pendingDelete ? nameOf(pendingDelete, labels) : "",
          count: pendingDelete?.count ?? 0,
        }}
      />
    </p>
  </Confirmation>
);

DeleteConfirmation.propTypes = {
  labels: PropTypes.object.isRequired,
  onCancel: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
  pendingDelete: PropTypes.object,
};

// Switcher next to the title
const BibliographyMenuComponent = ({
  activeTitle,
  activeCount,
  citationStyle,
  onRename,
}) => {
  const labels = useLabels();
  const bibliographies = useBibliographies(activeTitle, activeCount, false);
  const {
    open,
    pendingDelete,
    setPendingDelete,
    handleNew,
    handleDuplicate,
    handleConfirmDelete,
    handleCancelDelete,
  } = useBibliographyActions({ citationStyle, labels });
  const active = bibliographies.find((b) => b.isActive);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <ShadcnButton
            variant="ghost"
            className="-ml-2 h-9 min-w-0 max-w-[calc(100%+0.5rem)] gap-1.5 px-2 text-base font-semibold"
            aria-label={labels.switchLabel}
            title={labels.switchLabel}
          >
            <span
              className={cx("truncate", {
                "text-muted-foreground": !active?.title,
              })}
            >
              {active ? nameOf(active, labels) : labels.untitled}
            </span>
            <ChevronDown
              className="size-4 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
          </ShadcnButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="start"
          className="max-h-[70vh] w-64 overflow-y-auto"
        >
          <DropdownMenuLabel className="text-xs text-muted-foreground">
            {labels.listLabel}
          </DropdownMenuLabel>
          {bibliographies.map((b) => (
            <DropdownMenuItem key={b.id} onClick={() => open(b.id)}>
              <Check
                className={cx("size-4", { invisible: !b.isActive })}
                aria-hidden="true"
              />
              <span
                className={cx("min-w-0 flex-1 truncate", { italic: !b.title })}
              >
                {nameOf(b, labels)}
              </span>
              <span className="text-xs tabular-nums text-muted-foreground">
                {b.count}
              </span>
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handleNew}>
            <Plus className="size-4" aria-hidden="true" />
            {labels.newLabel}
          </DropdownMenuItem>
          {active && onRename && (
            <DropdownMenuItem onClick={onRename}>
              <Pencil className="size-4" aria-hidden="true" />
              <FormattedMessage
                id="zbib.bibliographies.rename"
                defaultMessage="Rename"
              />
            </DropdownMenuItem>
          )}
          {active && (
            <DropdownMenuItem onClick={() => handleDuplicate(active)}>
              <Copy className="size-4" aria-hidden="true" />
              <FormattedMessage
                id="zbib.bibliographies.duplicateThis"
                defaultMessage="Duplicate this bibliography"
              />
            </DropdownMenuItem>
          )}
          {active && (
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onClick={() => setPendingDelete(active)}
            >
              <Trash2 className="size-4" aria-hidden="true" />
              <FormattedMessage
                id="zbib.bibliographies.deleteThis"
                defaultMessage="Delete this bibliography"
              />
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <DeleteConfirmation
        pendingDelete={pendingDelete}
        labels={labels}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </>
  );
};

BibliographyMenuComponent.propTypes = {
  onRename: PropTypes.func,
  activeCount: PropTypes.number,
  activeTitle: PropTypes.string,
  citationStyle: PropTypes.string,
};

// The single Help link in the header; the guide dialog also holds About
const GuideMenuComponent = ({ guidePage, onGuidePageChange }) => (
  <ShadcnButton
    variant="link"
    size="sm"
    className="h-7 px-0 font-normal text-muted-foreground hover:text-foreground hover:no-underline"
    onClick={() => onGuidePageChange(guidePage ? null : "help")}
  >
    <FormattedMessage id="zbib.help" defaultMessage="Help" />
  </ShadcnButton>
);

GuideMenuComponent.propTypes = {
  guidePage: PropTypes.oneOf(GUIDE_PAGES),
  onGuidePageChange: PropTypes.func.isRequired,
};

export const GuideMenu = memo(GuideMenuComponent);
export const BibliographyMenu = memo(BibliographyMenuComponent);
