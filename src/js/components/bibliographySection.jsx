import cx from "classnames";
import PropTypes from "prop-types";
import { cloneElement, useCallback, useState, memo } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import { pick } from "web-common/utils";
import Bibliography from "./bibliography";
import { consumePendingTitleEdit } from "../bibliographies";
import Editable from "./ui/editable";
import ExportTools from "./export-tools";
import { ExampleChips } from "./examples";
import { Button as ShadcnButton } from "./ui/button";
import { Pencil, LoaderCircle } from "lucide-react";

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
        "section-bibliography flex flex-col border-t bg-background",
        {
          loading: !isReady,
          empty: isEmpty,
        },
      )}
      suppressHydrationWarning={true}
    >
      <div className="border-b bg-background">
        <div className="flex w-full max-w-4xl flex-wrap items-center gap-x-2 gap-y-2 px-4 py-2.5 sm:px-6">
          <div className="flex min-w-0 flex-1 basis-48 items-center gap-3">
            {isReadOnly ? (
              <h1 className="bibliography-title truncate text-base font-semibold">
                {title || (
                  <FormattedMessage
                    id="zbib.bibliography"
                    defaultMessage="Bibliography"
                  />
                )}
              </h1>
            ) : isEditingTitle ? (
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
                  tabIndex={null}
                  className="block min-w-0 cursor-text rounded-md px-1.5 py-0.5"
                  contentClassName="truncate"
                  controlClassName="w-full rounded-md border bg-background px-1.5 py-0.5 text-base font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                  autoFocus
                  selectOnFocus
                />
              </h2>
            ) : props.titleAccessory ? (
              <h2 className="bibliography-title min-w-0 text-base font-semibold">
                {cloneElement(props.titleAccessory, {
                  onRename: handleTitleEdit,
                })}
              </h2>
            ) : null}
            {itemCount > 0 && (
              <span className="hidden shrink-0 text-sm text-muted-foreground sm:inline">
                {intl.formatMessage(
                  {
                    id: "zbib.bibliography.count",
                    defaultMessage:
                      "{count, plural, one {# entry} other {# entries}}",
                  },
                  { count: itemCount },
                )}
              </span>
            )}
          </div>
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
          </div>
        </div>
      </div>

      {isEmpty ? (
        <div className="w-full max-w-4xl px-4 py-10 sm:px-6">
          <h2 className="empty-title text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">
            <FormattedMessage
              id="zbib.bibliography.emptyTitle"
              defaultMessage="Start your bibliography"
            />
          </h2>
          <p className="empty-lead mt-3 max-w-xl text-base text-muted-foreground">
            <FormattedMessage
              id="zbib.bibliography.emptyLead"
              defaultMessage="Every citation you look up is added here and saved in this browser. Reorder, edit, and export them when you’re ready."
            />
          </p>
          {props.onTranslationRequest && (
            <ExampleChips
              className="mt-6 w-full"
              onTranslationRequest={props.onTranslationRequest}
            />
          )}
        </div>
      ) : isReady ? (
        <div className="w-full max-w-4xl px-1 py-2 sm:px-3">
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
