import PropTypes from "prop-types";
import { useCallback, useId, memo, useRef } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import { Button as ShadcnButton } from "./ui/button";
import { Badge } from "./ui/badge";
import { LoaderCircle } from "lucide-react";
import { isTriggerEvent } from "web-common/utils";
import { useFocusManager } from "web-common/hooks";

import Modal from "./modal";

const ChoiceItem = memo(({ item, onItemSelect }) => {
  const id = useId();
  let badge = null;
  let title = item.value.title || "";

  if (item.source === "url") {
    let badges = [];
    let matches = title.match(/^\[([A-Z]*)\]/);
    while (matches) {
      const badge = matches[1]
        .split(" ")
        .map(
          (w) => w.substring(0, 1).toUpperCase() + w.substring(1).toLowerCase(),
        )
        .join(" ");
      badges.push(badge);
      title = title.substring(matches[0].length);
      matches = title.match(/^\[([A-Z]*)\]/);
    }
    badges = [...new Set(badges)].filter((b) => b.length > 1);
    if (badges.length) {
      badge = badges[0];
    }
  } else if (item.value.itemType) {
    badge = item.value.itemType;
  }

  return (
    <li
      aria-labelledby={id}
      className="cursor-pointer px-3 py-2.5 outline-none hover:bg-muted focus-visible:bg-muted"
      data-signature={item.signature}
      onKeyDown={onItemSelect}
      onClick={onItemSelect}
      tabIndex={-2}
    >
      {/* { badge && <span className="badge badge-light d-sm-none">{ badge }</span> } */}
      <h5
        id={id}
        className="flex items-start justify-between gap-3 text-sm font-medium"
      >
        <span>{title}</span>
        {badge && (
          <Badge variant="secondary" className="shrink-0">
            {badge}
          </Badge>
        )}
      </h5>
      <p className="mt-0.5 text-xs text-muted-foreground">
        {item.value.description}
      </p>
    </li>
  );
});

ChoiceItem.propTypes = {
  item: PropTypes.object,
  onItemSelect: PropTypes.func,
};

ChoiceItem.displayName = "ChoiceItem";

const getItem = (ev, items) =>
  items.find(
    (item) =>
      item.signature ===
      ev.currentTarget.closest("[data-signature]")?.dataset.signature,
  );

const MultipleChoiceDialog = (props) => {
  const {
    activeDialog,
    isTranslatingMore,
    moreItemsLink,
    multipleChoiceItems,
    onMultipleChoiceCancel,
    onMultipleChoiceMore,
    onMultipleChoiceSelect,
  } = props;
  const listRef = useRef(null);
  const { focusNext, focusPrev, receiveBlur, receiveFocus } =
    useFocusManager(listRef);
  const persistBtnWidth = useRef(null); // To avoid button size change when spinner is shown, store the button width in a ref when it is firts rendered
  const intl = useIntl();

  const handleItemSelect = useCallback(
    (ev) => {
      if (isTriggerEvent(ev)) {
        const item = getItem(ev, multipleChoiceItems);
        onMultipleChoiceSelect(item);
        ev.stopPropagation();
      }
    },
    [multipleChoiceItems, onMultipleChoiceSelect],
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

  const handleModalAfterOpen = useCallback(() => {
    listRef.current.focus();
  }, []);

  const handleMoreButtonClick = useCallback(() => {
    listRef.current.focus(); // move focus back to the list, because the button will be disabled
    onMultipleChoiceMore();
  }, [onMultipleChoiceMore]);

  const title = intl.formatMessage({
    id: "zbib.multipleChoice.prompt",
    defaultMessage: "Please select a citation from the list",
  });

  return multipleChoiceItems && activeDialog === "MULTIPLE_CHOICE_DIALOG" ? (
    <Modal
      isOpen={activeDialog === "MULTIPLE_CHOICE_DIALOG"}
      contentlabel={title}
      className="multiple-choice-dialog max-h-[85dvh] grid-rows-[auto_minmax(0,1fr)] sm:max-w-2xl"
      onRequestClose={onMultipleChoiceCancel}
      onAfterOpen={handleModalAfterOpen}
    >
      <div className="flex min-h-0 flex-col gap-3" tabIndex={-1}>
        <div className="min-h-0 flex-1 overflow-y-auto" tabIndex={-1}>
          <ul
            tabIndex={0}
            ref={listRef}
            onFocus={receiveFocus}
            onBlur={receiveBlur}
            onKeyDown={handleListKeyDown}
            aria-label="Results"
            className="divide-y rounded-md border"
          >
            {multipleChoiceItems.map((item) => (
              <ChoiceItem
                key={item.signature}
                item={item}
                onItemSelect={handleItemSelect}
              />
            ))}
          </ul>
        </div>
        {moreItemsLink && (
          <div className="flex items-center justify-between gap-3 border-t pt-3">
            <div className="text-sm text-muted-foreground">
              <FormattedMessage
                id="zbib.multipleChoice.selectionCount"
                defaultMessage="{count, plural, one {# item found} other {# items found}}"
                values={{ count: multipleChoiceItems.length }}
              />
            </div>
            <ShadcnButton
              ref={(ref) => (persistBtnWidth.current = ref?.offsetWidth)}
              style={
                isTranslatingMore ? { width: persistBtnWidth.current } : {}
              }
              disabled={isTranslatingMore}
              variant="outline"
              className="min-w-28"
              onClick={handleMoreButtonClick}
            >
              {isTranslatingMore ? (
                <LoaderCircle className="h-4 w-4 text-primary animate-spin" />
              ) : (
                <FormattedMessage
                  id="zbib.multipleChoice.more"
                  defaultMessage="More…"
                />
              )}
            </ShadcnButton>
          </div>
        )}
      </div>
    </Modal>
  ) : null;
};

MultipleChoiceDialog.propTypes = {
  activeDialog: PropTypes.string,
  isTranslatingMore: PropTypes.bool,
  moreItemsLink: PropTypes.string,
  multipleChoiceItems: PropTypes.array,
  onMultipleChoiceCancel: PropTypes.func.isRequired,
  onMultipleChoiceMore: PropTypes.func.isRequired,
  onMultipleChoiceSelect: PropTypes.func.isRequired,
};

export default memo(MultipleChoiceDialog);
