import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import PropTypes from "prop-types";
import cx from "classnames";
import { FormattedMessage, useIntl } from "react-intl";
import {
  BookOpenText,
  Check,
  ChevronsUpDown,
  Copy,
  ExternalLink,
  HelpCircle,
  Info,
  Lightbulb,
  MessageSquare,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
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
import { AccountPanel } from "./account";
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

// Show a filter box once the list is long enough to need one
const FILTER_THRESHOLD = 8;

export const GUIDE_PAGES = ["examples", "about", "help", "faq"];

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

const useBibliographyActions = ({
  citationStyle,
  onRenameActive,
  labels,
}) => {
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

// A row's name, which turns into a text field while it is being renamed
const RenameField = ({ initialValue, label, onCommit, onCancel }) => {
  const inputRef = useRef(null);
  const [value, setValue] = useState(initialValue);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  return (
    <input
      ref={inputRef}
      value={value}
      aria-label={label}
      maxLength={500}
      onChange={(ev) => setValue(ev.target.value)}
      onBlur={() => onCommit(value)}
      onKeyDown={(ev) => {
        if (ev.key === "Enter") {
          ev.preventDefault();
          onCommit(value);
        } else if (ev.key === "Escape") {
          ev.preventDefault();
          ev.stopPropagation();
          onCancel();
        }
      }}
      className="h-8 w-full rounded-md border bg-background px-2 text-sm shadow-sm focus-visible:!outline-none focus-visible:ring-2 focus-visible:ring-ring"
    />
  );
};

RenameField.propTypes = {
  initialValue: PropTypes.string,
  label: PropTypes.string.isRequired,
  onCancel: PropTypes.func.isRequired,
  onCommit: PropTypes.func.isRequired,
};

const BibliographyRow = ({
  bibliography: b,
  isRenaming,
  labels,
  onOpen,
  onStartRename,
  onRename,
  onStopRename,
  onDuplicate,
  onDelete,
}) => {
  const name = nameOf(b, labels);

  if (isRenaming) {
    return (
      <li className="px-0.5 py-0.5">
        <RenameField
          initialValue={b.title}
          label={labels.renameLabel}
          onCommit={(title) => {
            onRename(b, title);
            onStopRename();
          }}
          onCancel={onStopRename}
        />
      </li>
    );
  }

  return (
    <li className="group relative">
      <button
        type="button"
        onClick={() => onOpen(b.id)}
        onDoubleClick={() => onStartRename(b.id)}
        aria-current={b.isActive ? "page" : undefined}
        title={name}
        className={cx(
          "flex w-full items-center gap-2 rounded-md py-1.5 pl-2 pr-9 text-left text-sm transition-colors",
          b.isActive
            ? "bg-background font-medium text-foreground shadow-sm ring-1 ring-border"
            : "text-muted-foreground hover:bg-muted hover:text-foreground",
        )}
      >
        <BookOpenText
          className={cx(
            "size-4 shrink-0",
            b.isActive ? "text-primary" : "text-muted-foreground",
          )}
          aria-hidden="true"
        />
        <span className={cx("min-w-0 flex-1 truncate", { italic: !b.title })}>
          {name}
        </span>
      </button>
      <span
        className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-xs tabular-nums text-muted-foreground group-focus-within:invisible group-hover:invisible group-has-[[data-state=open]]:invisible"
        aria-hidden="true"
      >
        {b.count}
      </span>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <ShadcnButton
            variant="ghost"
            size="icon"
            className="absolute right-1 top-1/2 size-7 -translate-y-1/2 text-muted-foreground opacity-0 hover:text-foreground focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 data-[state=open]:opacity-100"
            aria-label={`${labels.optionsLabel}: ${name}`}
          >
            <MoreHorizontal className="size-4" aria-hidden="true" />
          </ShadcnButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="start"
          side="right"
          className="w-48"
          // Leave focus where the chosen action puts it (the rename field,
          // a new row, the delete dialog) rather than back on this button
          onCloseAutoFocus={(ev) => ev.preventDefault()}
        >
          <DropdownMenuItem onClick={() => onStartRename(b.id)}>
            <Pencil className="size-4" aria-hidden="true" />
            <FormattedMessage
              id="zbib.bibliographies.rename"
              defaultMessage="Rename"
            />
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onDuplicate(b)}>
            <Copy className="size-4" aria-hidden="true" />
            <FormattedMessage
              id="zbib.bibliographies.duplicate"
              defaultMessage="Duplicate"
            />
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onClick={() => onDelete(b)}
          >
            <Trash2 className="size-4" aria-hidden="true" />
            <FormattedMessage
              id="zbib.bibliographies.delete"
              defaultMessage="Delete bibliography"
            />
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </li>
  );
};

BibliographyRow.propTypes = {
  bibliography: PropTypes.object.isRequired,
  isRenaming: PropTypes.bool,
  labels: PropTypes.object.isRequired,
  onDelete: PropTypes.func.isRequired,
  onDuplicate: PropTypes.func.isRequired,
  onOpen: PropTypes.func.isRequired,
  onRename: PropTypes.func.isRequired,
  onStartRename: PropTypes.func.isRequired,
  onStopRename: PropTypes.func.isRequired,
};

const SectionLabel = ({ children }) => (
  <span className="px-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
    {children}
  </span>
);

SectionLabel.propTypes = { children: PropTypes.node };

const guideItems = [
  {
    page: "examples",
    icon: Lightbulb,
    label: <FormattedMessage id="zbib.examples" defaultMessage="Examples" />,
  },
  {
    page: "about",
    icon: Info,
    label: <FormattedMessage id="zbib.about" defaultMessage="About" />,
  },
  {
    page: "help",
    icon: HelpCircle,
    label: <FormattedMessage id="zbib.help" defaultMessage="Help" />,
  },
  {
    page: "faq",
    icon: MessageSquare,
    label: <FormattedMessage id="zbib.faq" defaultMessage="FAQ" />,
  },
];

const navItemClass = (isActive) =>
  cx(
    "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors",
    isActive
      ? "bg-background font-medium text-foreground shadow-sm ring-1 ring-border"
      : "text-muted-foreground hover:bg-muted hover:text-foreground",
  );

// Left rail on large screens: the bibliographies, then the guide and links
const BibliographySidebarComponent = ({
  activeTitle,
  activeCount,
  citationStyle,
  guidePage,
  onGuidePageChange,
  onRenameActive,
}) => {
  const labels = useLabels();
  const bibliographies = useBibliographies(activeTitle, activeCount);
  const {
    open,
    pendingDelete,
    setPendingDelete,
    handleNew,
    handleRename,
    handleDuplicate,
    handleConfirmDelete,
    handleCancelDelete,
  } = useBibliographyActions({
    citationStyle,
    onRenameActive,
    labels,
  });
  const [renamingId, setRenamingId] = useState(null);
  const [filter, setFilter] = useState("");
  const showFilter = bibliographies.length >= FILTER_THRESHOLD;
  const query = showFilter ? filter.trim().toLowerCase() : "";
  const visible = query
    ? bibliographies.filter((b) =>
        nameOf(b, labels).toLowerCase().includes(query),
      )
    : bibliographies;
  const stopRename = useCallback(() => setRenamingId(null), []);

  return (
    <nav
      aria-label={labels.sidebarLabel}
      className="hidden w-64 shrink-0 flex-col border-r bg-muted/30 lg:flex"
    >
      <div className="flex min-h-14 items-center justify-between gap-2 border-b px-3">
        <SectionLabel>{labels.listLabel}</SectionLabel>
        <ShadcnButton
          variant="ghost"
          size="icon"
          className="size-8 text-muted-foreground hover:text-foreground"
          onClick={handleNew}
          aria-label={labels.newLabel}
          title={labels.newLabel}
        >
          <Plus className="size-4" aria-hidden="true" />
        </ShadcnButton>
      </div>

      {showFilter && (
        <div className="px-2 pt-2">
          <div className="flex h-8 items-center gap-1.5 rounded-md border bg-background px-2 focus-within:ring-2 focus-within:ring-ring">
            <Search
              className="size-3.5 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              value={filter}
              onChange={(ev) => setFilter(ev.target.value)}
              onKeyDown={(ev) => ev.key === "Escape" && setFilter("")}
              placeholder={labels.filterLabel}
              aria-label={labels.filterLabel}
              className="h-full min-w-0 flex-1 bg-transparent text-sm focus-visible:!outline-none"
            />
          </div>
        </div>
      )}

      <ul
        aria-label={labels.listLabel}
        className="min-h-0 flex-1 space-y-0.5 overflow-y-auto overscroll-contain p-2"
      >
        {visible.map((b) => (
          <BibliographyRow
            key={b.id}
            bibliography={b}
            isRenaming={renamingId === b.id}
            labels={labels}
            onOpen={open}
            onStartRename={setRenamingId}
            onRename={handleRename}
            onStopRename={stopRename}
            onDuplicate={handleDuplicate}
            onDelete={setPendingDelete}
          />
        ))}
        {visible.length === 0 && (
          <li className="px-2 py-1.5 text-sm italic text-muted-foreground">
            {labels.noMatches}
          </li>
        )}
        <li>
          <button
            type="button"
            onClick={handleNew}
            className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Plus className="size-4 shrink-0" aria-hidden="true" />
            {labels.newLabel}
          </button>
        </li>
      </ul>

      <div className="shrink-0 space-y-1 border-t p-2">
        <div className="pb-1 pt-1">
          <SectionLabel>{labels.guideLabel}</SectionLabel>
        </div>
        <ul className="space-y-0.5">
          {guideItems.map(({ page, icon: Icon, label }) => (
            <li key={page}>
              <button
                type="button"
                className={navItemClass(guidePage === page)}
                aria-current={guidePage === page ? "page" : undefined}
                aria-pressed={guidePage === page}
                onClick={() =>
                  onGuidePageChange(guidePage === page ? null : page)
                }
              >
                <Icon
                  className={cx(
                    "size-4 shrink-0",
                    guidePage === page && "text-primary",
                  )}
                  aria-hidden="true"
                />
                {label}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <AccountPanel />

      <div className="flex shrink-0 flex-wrap gap-x-3 gap-y-1 border-t px-4 py-2.5 text-xs text-muted-foreground">
        {EXTERNAL_LINKS.map(({ href, label }) => (
          <a
            key={href}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:text-foreground"
          >
            {label}
            <ExternalLink className="size-3" aria-hidden="true" />
          </a>
        ))}
      </div>

      <DeleteConfirmation
        pendingDelete={pendingDelete}
        labels={labels}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </nav>
  );
};

BibliographySidebarComponent.propTypes = {
  activeCount: PropTypes.number,
  activeTitle: PropTypes.string,
  citationStyle: PropTypes.string,
  guidePage: PropTypes.oneOf(GUIDE_PAGES),
  onGuidePageChange: PropTypes.func.isRequired,
  onRenameActive: PropTypes.func,
};

// Compact switcher next to the title, below the large-screen breakpoint
const BibliographyMenuComponent = ({
  activeTitle,
  activeCount,
  citationStyle,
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
            size="icon"
            className="size-8 shrink-0 text-muted-foreground hover:text-foreground lg:hidden"
            aria-label={labels.switchLabel}
            title={labels.switchLabel}
          >
            <ChevronsUpDown className="size-4" aria-hidden="true" />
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
  activeCount: PropTypes.number,
  activeTitle: PropTypes.string,
  citationStyle: PropTypes.string,
};

export const BibliographySidebar = memo(BibliographySidebarComponent);
export const BibliographyMenu = memo(BibliographyMenuComponent);
