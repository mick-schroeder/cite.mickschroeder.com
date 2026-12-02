import cx from "classnames";
import PropTypes from "prop-types";
import { useCallback, useState, memo } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import { pick } from "web-common/utils";
import Bibliography from "./bibliography";
import { consumePendingTitleEdit } from "../bibliographies";
import DeleteAllButton from "./delete-all-button";
import Editable from "./ui/editable";
import ExportTools from "./export-tools";
import StyleSelector from "./style-selector";
import { ExampleChips } from "./examples";
import { Button as ShadcnButton } from "./ui/button";
import { BookOpenText, Pencil, LoaderCircle } from "lucide-react";

const BibliographySection = (props) => {
  const {
    isPrintMode,
    isReadOnly,
    isReady,
    localCitationsCount,
    onCancelPrintMode,
    onTitleChanged,
    title,
  } = props;
  const [isEditingTitle, setIsEditingTitle] = useState(
    () => !isReadOnly && consumePendingTitleEdit(),
  );
  const intl = useIntl();

  const handleTitleEdit = useCallback(() => {
    setIsEditingTitle(true);
  }, []);

  const handleTitleCommit = useCallback(
    (newValue, hasChanged) => {
      if (hasChanged) {
        onTitleChanged(newValue);
      }
      setIsEditingTitle(false);
    },
    [onTitleChanged],
  );

  const handleTitleCancel = useCallback(() => {
    setIsEditingTitle(false);
  }, []);

  const itemCount = props.bibliography.items.length;
  const isEmpty = !isReadOnly && localCitationsCount === 0;

  return (
    <section
      id="section-bibliography"
      aria-label="Bibliography"
      className={cx(
        "section-bibliography flex flex-col border-t bg-background lg:min-h-full lg:border-t-0",
        {
          loading: !isReady,
          empty: isEmpty,
        },
      )}
      suppressHydrationWarning={true}
    >
      <div className="z-20 flex flex-wrap items-center gap-x-2 gap-y-2 border-b bg-background/95 px-3 py-2 backdrop-blur supports-[backdrop-filter]:bg-background/80 sm:px-4 lg:sticky lg:top-0 lg:min-h-14">
        <div className="flex min-w-0 flex-1 basis-0 items-center gap-2 sm:basis-48">
          <BookOpenText
            className="hidden size-4 shrink-0 text-primary sm:block"
            aria-hidden="true"
          />
          {isReadOnly ? (
            <h1 className="bibliography-title truncate text-base font-semibold">
              {title || (
                <FormattedMessage
                  id="zbib.bibliography"
                  defaultMessage="Bibliography"
                />
              )}
            </h1>
          ) : (
            <h2 className="bibliography-title min-w-0 flex-1 text-base font-semibold">
              <Editable
                aria-label="Bibliography Title"
                placeholder="Bibliography"
                value={title || ""}
                isActive={isEditingTitle}
                onCommit={handleTitleCommit}
                onCancel={handleTitleCancel}
                onClick={handleTitleEdit}
                onFocus={handleTitleEdit}
                tabIndex={isEditingTitle ? null : 0}
                className="block min-w-0 cursor-text rounded-md px-1.5 py-0.5 hover:bg-muted"
                contentClassName="truncate"
                controlClassName="w-full rounded-md border bg-background px-1.5 py-0.5 text-base font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                autoFocus
                selectOnFocus
              />
            </h2>
          )}
          {props.titleAccessory}
          {itemCount > 0 && (
            <span
              className="hidden shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs font-medium tabular-nums text-muted-foreground sm:inline"
              title={intl.formatMessage(
                {
                  id: "zbib.bibliography.count",
                  defaultMessage:
                    "{count, plural, one {# entry} other {# entries}}",
                },
                { count: itemCount },
              )}
            >
              {itemCount}
            </span>
          )}
        </div>
        {!isReadOnly && (
          <StyleSelector
            className="order-last w-full min-w-0 basis-full sm:order-none sm:w-56 sm:flex-none sm:basis-auto lg:w-64"
            citationStyle={props.citationStyle ?? ""}
            citationStyles={
              Array.isArray(props.citationStyles) ? props.citationStyles : []
            }
            onCitationStyleChanged={props.onCitationStyleChanged}
          />
        )}
        <div
          className={cx("ml-auto flex shrink-0 items-center gap-1", {
            hidden: isEmpty,
          })}
        >
          {isReady && isPrintMode && (
            <ShadcnButton
              size="sm"
              variant="outline"
              onClick={onCancelPrintMode}
              className="btn-edit-bibliography gap-1.5"
            >
              <Pencil className="size-4" aria-hidden="true" />
              <FormattedMessage
                id="zbib.bibliography.edit"
                defaultMessage="Edit bibliography"
              />
            </ShadcnButton>
          )}
          <ExportTools
            itemCount={itemCount}
            {...pick(props, [
              "getCopyData",
              "onDownloadFile",
              "isReadOnly",
              "isReady",
              "onSaveToZoteroShow",
            ])}
          />
          {!isReadOnly && isReady && (
            <DeleteAllButton
              bibliographyCount={props.bibliography.items.length}
              {...pick(props, ["onDeleteCitations"])}
            />
          )}
        </div>
      </div>

      {isEmpty ? (
        <div className="mx-auto flex w-full max-w-xl flex-col items-center px-6 py-12 text-center lg:py-20">
          <img
            className="empty-bibliography h-auto w-28 opacity-90"
            src="static/images/schroeder-cite-card.svg"
            alt=""
            width="112"
            height="112"
            loading="lazy"
            decoding="async"
            role="presentation"
          />
          <h2 className="empty-title mt-4 text-lg font-semibold">
            <FormattedMessage
              id="zbib.bibliography.emptyTitle"
              defaultMessage="Start your bibliography"
            />
          </h2>
          <p className="empty-lead mt-1 max-w-sm text-sm text-muted-foreground">
            <FormattedMessage
              id="zbib.bibliography.emptyLead"
              defaultMessage="Every citation you look up is added here and saved in this browser. Reorder, edit, and export them when you’re ready."
            />
          </p>
          {props.onTranslationRequest && (
            <ExampleChips
              className="mt-8 w-full"
              onTranslationRequest={props.onTranslationRequest}
            />
          )}
        </div>
      ) : isReady ? (
        <div className="mx-auto w-full max-w-4xl px-1 py-2 sm:px-4">
        <Bibliography
          {...pick(props, [
            "bibliographyRendered",
            "bibliographyRenderedNodes",
            "copySingleState",
            "onCopySingle",
            "isNoteStyle",
            "isNumericStyle",
            "isSortedStyle",
            "isReadOnly",
            "bibliography",
            "onCitationCopyDialogOpen",
            "onDeleteEntry",
            "onEditorOpen",
            "onReorderCitations",
            "styleHasBibliography",
          ])}
        />
        </div>
      ) : (
        <div className="flex justify-center py-12">
          <LoaderCircle
            className="size-5 animate-spin text-primary"
            aria-label="Loading"
          />
        </div>
      )}

    </section>
  );
};

BibliographySection.propTypes = {
  bibliography: PropTypes.object,
  citationStyle: PropTypes.string,
  citationStyles: PropTypes.array,
  onCitationStyleChanged: PropTypes.func,
  onTranslationRequest: PropTypes.func,
  isPrintMode: PropTypes.bool,
  isReadOnly: PropTypes.bool,
  isReady: PropTypes.bool,
  localCitationsCount: PropTypes.number,
  onCancelPrintMode: PropTypes.func.isRequired,
  onTitleChanged: PropTypes.func.isRequired,
  title: PropTypes.string,
  titleAccessory: PropTypes.node,
};

export default memo(BibliographySection);
