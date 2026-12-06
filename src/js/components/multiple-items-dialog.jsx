import { X } from "lucide-react";
import { Button as ShadcnButton } from "./ui/button";
import { Checkbox } from "./ui/checkbox";
import { formatBib, formatFallback } from "web-common/cite";
import { FormattedMessage, useIntl } from "react-intl";
import { isTriggerEvent } from "web-common/utils";
import {
  memo,
  useEffect,
  useMemo,
  useCallback,
  useRef,
  useState,
  forwardRef,
  useImperativeHandle,
} from "react";
import { useFocusManager, usePrevious } from "web-common/hooks";
import PropTypes from "prop-types";

import Modal from "./modal";

const MultipleLitemsList = forwardRef(
  ({ multipleItems, selectedItems, onItemSelectionChange }, ref) => {
    const listRef = useRef(null);
    const { focusNext, focusPrev, receiveBlur, receiveFocus } =
      useFocusManager(listRef);

    useImperativeHandle(ref, () => ({
      focus: () => listRef.current?.focus(),
    }));

    const bibliographyRendered = useMemo(() => {
      if (!multipleItems) {
        return null;
      }
      const { bibliographyItems, bibliographyMeta, styleHasBibliography } =
        multipleItems;
      return styleHasBibliography && bibliographyMeta
        ? formatBib(bibliographyItems, bibliographyMeta)
        : formatFallback(bibliographyItems);
    }, [multipleItems]);

    const bibliographyRenderedNodes = useMemo(() => {
      if (!bibliographyRendered) {
        return [];
      }
      const div = document.createElement("div");
      div.innerHTML = bibliographyRendered;
      div.querySelectorAll("a").forEach((link) => {
        link.setAttribute("rel", "nofollow");
      });
      return div.firstChild.children;
    }, [bibliographyRendered]);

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

    return (
      <ul
        tabIndex={0}
        ref={listRef}
        onFocus={receiveFocus}
        onBlur={receiveBlur}
        onKeyDown={handleListKeyDown}
        aria-label="Results"
        className="divide-y rounded-md border"
      >
        {(multipleItems?.bibliographyItems ?? []).map((item, index) => (
          <li
            aria-labelledby={`citation-${item.id}`}
            key={item.id}
            data-key={item.id}
            className="flex cursor-pointer items-start gap-3 px-3 py-2.5 hover:bg-muted"
            onClick={onItemSelectionChange}
          >
            <div
              id={`citation-${item.id}`}
              className="csl-entry-container min-w-0 flex-1 text-sm"
              dangerouslySetInnerHTML={{
                __html:
                  bibliographyRenderedNodes[index]?.innerHTML || item.value,
              }}
            />
            <div className="shrink-0 pt-0.5">
              <Checkbox
                aria-labelledby={`citation-${item.id}`}
                checked={selectedItems.includes(item.id)}
                tabIndex={-2}
              />
            </div>
          </li>
        ))}
      </ul>
    );
  },
);

MultipleLitemsList.displayName = "MultipleLitemsList";

MultipleLitemsList.propTypes = {
  multipleItems: PropTypes.shape({
    bibliographyItems: PropTypes.arrayOf(
      PropTypes.shape({
        id: PropTypes.string.isRequired,
        value: PropTypes.string.isRequired,
      }),
    ).isRequired,
    bibliographyMeta: PropTypes.object,
    styleHasBibliography: PropTypes.bool,
  }),
  selectedItems: PropTypes.arrayOf(PropTypes.string).isRequired,
  onItemSelectionChange: PropTypes.func.isRequired,
};

const MultipleItemsDialog = (props) => {
  const {
    activeDialog,
    multipleItems,
    onMultipleItemsSelect,
    onMultipleItemsCancel,
  } = props;
  const listRef = useRef(null);
  const footerRef = useRef(null);
  const skipNextFocusRef = useRef(false); // required for modal's scopedTab (focus trap) to work correctly
  const { focusNext, focusPrev, receiveBlur, receiveFocus, resetLastFocused } =
    useFocusManager(footerRef, {
      initialQuerySelector: ".btn-outline-secondary:not(:disabled)",
    });
  const [selectedItems, setSelectedItems] = useState([]);
  const prevActiveDialog = usePrevious(activeDialog);
  const intl = useIntl();
  const isOpen = multipleItems && activeDialog === "MULTIPLE_ITEMS_DIALOG";

  const handleItemSelectionChange = useCallback(
    (ev) => {
      const itemKey = ev.target.closest("[data-key]").dataset.key;

      if (!isTriggerEvent(ev)) {
        return;
      }

      ev.stopPropagation();

      setSelectedItems(
        selectedItems.includes(itemKey)
          ? selectedItems.filter((i) => i != itemKey)
          : [...selectedItems, itemKey],
      );
    },
    [selectedItems],
  );

  const handleAddSelected = useCallback(() => {
    onMultipleItemsSelect(selectedItems);
  }, [selectedItems, onMultipleItemsSelect]);

  const handleCancel = useCallback(() => {
    onMultipleItemsCancel();
  }, [onMultipleItemsCancel]);

  const handleSelectAll = useCallback(() => {
    setSelectedItems(multipleItems.bibliographyItems.map((item) => item.id));
  }, [multipleItems]);

  const handleClearSelection = useCallback(() => {
    setSelectedItems([]);
  }, []);

  const handleFocus = useCallback(
    (ev) => {
      if (skipNextFocusRef.current) {
        skipNextFocusRef.current = false;
      } else {
        receiveFocus(ev);
      }
    },
    [receiveFocus],
  );

  const handleBlur = useCallback(
    (ev) => {
      // Forget the last focused element every time the footer loses focus
      // This means that, once at least one item is selected, after tabbing to the footer focus goes to the "Add Selected" button
      receiveBlur(ev);
      resetLastFocused();
    },
    [receiveBlur, resetLastFocused],
  );

  const handleFooterKeyDown = useCallback(
    (ev) => {
      if (ev.key === "ArrowRight") {
        focusNext(ev, { useCurrentTarget: false });
      } else if (ev.key === "ArrowLeft") {
        focusPrev(ev, { useCurrentTarget: false });
      } else if (ev.key === "Tab" && !ev.shiftKey) {
        // for the modal's focus trap to work correctly, we need to make sure the focus is moved to the footerRef
        // (scopedTab in react-modal needs focus to be on the last "tabbable" so that it can trap the focus)
        skipNextFocusRef.current = true;
        footerRef.current.focus();
        footerRef.current.tabIndex = 0;
        footerRef.current.dataset.focusRoot = "";
      }
    },
    [focusNext, focusPrev],
  );

  const handleModalAfterOpen = useCallback(() => {
    listRef.current.focus();
  }, []);

  useEffect(() => {
    if (
      prevActiveDialog !== activeDialog &&
      activeDialog === "MULTIPLE_ITEMS_DIALOG"
    ) {
      setSelectedItems([]);
    }
  }, [activeDialog, prevActiveDialog]);

  const title = intl.formatMessage({
    id: "zbib.multipleItems.prompt",
    defaultMessage: "Please select citations from the list",
  });

  return (
    <Modal
      isOpen={!!isOpen}
      contentlabel={title}
      className="multiple-items-dialog max-h-[85dvh] grid-rows-[auto_minmax(0,1fr)] sm:max-w-2xl"
      onAfterOpen={handleModalAfterOpen}
      onRequestClose={handleCancel}
    >
      <div className="flex min-h-0 flex-col gap-3" tabIndex={-1}>
        <div className="min-h-0 flex-1 overflow-y-auto" tabIndex={-1}>
          <MultipleLitemsList
            ref={listRef}
            multipleItems={multipleItems}
            selectedItems={selectedItems}
            onItemSelectionChange={handleItemSelectionChange}
          />
        </div>
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-t pt-3"
          ref={footerRef}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyDown={handleFooterKeyDown}
          tabIndex={0}
        >
          <div className="flex items-center gap-1">
            <ShadcnButton
              variant="ghost"
              size="sm"
              onClick={handleSelectAll}
              tabIndex={-2}
            >
              <FormattedMessage
                id="zbib.multipleItems.selectAll"
                defaultMessage="Select All"
              />
            </ShadcnButton>
            <ShadcnButton
              variant="ghost"
              size="sm"
              onClick={handleClearSelection}
              tabIndex={-2}
            >
              <FormattedMessage
                id="zbib.multipleItems.clearSelection"
                defaultMessage="Clear Selection"
              />
            </ShadcnButton>
          </div>
          <ShadcnButton
            variant="outline"
            disabled={selectedItems.length === 0}
            className="btn-outline-secondary min-w-28"
            onClick={handleAddSelected}
            tabIndex={-2}
          >
            {selectedItems.length > 0 ? (
              <FormattedMessage
                id="zbib.multipleItems.confirmWithCount"
                defaultMessage="Add {count, plural, one {# Item} other {# Items}}"
                values={{ count: selectedItems.length }}
              />
            ) : (
              <FormattedMessage
                id="zbib.multipleItems.confirm"
                defaultMessage="Add Selected"
              />
            )}
          </ShadcnButton>
        </div>
      </div>
    </Modal>
  );
};

MultipleItemsDialog.propTypes = {
  activeDialog: PropTypes.string,
  multipleChoiceItems: PropTypes.array,
  multipleItems: PropTypes.object,
  onMultipleItemsCancel: PropTypes.func.isRequired,
  onMultipleItemsSelect: PropTypes.func.isRequired,
};

export default memo(MultipleItemsDialog);
