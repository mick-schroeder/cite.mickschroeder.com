import { Fragment, memo } from "react";
import PropTypes from "prop-types";
import cx from "classnames";
import { useIntl, FormattedMessage } from "react-intl";
import { Button as ShadcnButton } from "./ui/button";
import { X } from "lucide-react";
import { pick } from "web-common/utils";
import AdSlot from "./ad-slot";
import BibliographySection from "./bibliographySection";
import { BibliographyMenu } from "./bibliography-switcher";
import CiteTools from "./cite-tools";
import ConfirmAddDialog from "./confirm-add-dialog";
import Confirmation from "./confirmation";
import CopyCitationDialog from "./copy-citation-dialog";
import Editor from "./editor";
import { StatusBar } from "./footer";
import Navigation from "./navigation";
import { AccountButton } from "./account";
import Message from "./message";
import Modal from "./modal";
import MultipleChoiceDialog from "./multiple-choice-dialog";
import MultipleItemDialog from "./multiple-items-dialog";
import Review from "./review";
import { SiteBar } from "./site/site-bar";
import { SiteTitle } from "./site/site-title";
import StyleInstaller from "./style-installer";
import StyleSelector from "./style-selector";

const commonFormats = {
  b: (chunks) => <b>{chunks}</b>,
  i: (chunks) => <i>{chunks}</i>,
};

const titleCaseExample = "Circadian Mood Variations in Twitter Content";
const conversionExample = "Circadian mood variations in twitter content";
const sentenceCaseExample = (
  <Fragment>
    Circadian mood variations in{" "}
    <span style={{ color: "#e52e3d", fontWeight: "bold" }}>T</span>witter
    content
  </Fragment>
);

const ZBib = (props) => {
  const intl = useIntl();
  const saveToZotero = intl.formatMessage({
    id: "zbib.saveToZotero.title",
    defaultMessage: "Export to Zotero",
  });
  const resultLabel = intl.formatMessage({
    id: "zbib.review.title",
    defaultMessage: "Result",
  });
  const className = {
    "zotero-bib-container": true,
    "read-only": props.isReadOnly,
    write: !props.isReadOnly,
    welcome: props.messages.some((m) => m.kind === "WELCOME_MESSAGE"),
  };

  const showResult =
    !props.isReadOnly && (props.isTranslating || props.itemUnderReview);

  return (
    <div
      className={cx(className, "flex min-h-dvh w-full flex-col bg-background")}
    >
      <SiteBar current="https://cite.mickschroeder.com" className="shrink-0" />
      <div className="flex min-h-dvh w-full flex-col">
        <header className="w-full shrink-0">
          <Navigation accessory={<AccountButton />} />
        </header>

        <div className="zotero-bib-inner flex min-h-0 flex-1 flex-col">
          <div className="px-4 sm:px-6">
            <SiteTitle
              title={
                <FormattedMessage
                  id="zbib.brand.product"
                  defaultMessage="Citation Generator"
                />
              }
              description={
                <FormattedMessage
                  id="zbib.brand.tagline"
                  defaultMessage="Generate free citations and tidy PDF filenames."
                />
              }
            />
          </div>

          <main className="min-w-0 flex-1">
            {!props.isReadOnly && (
              <div className="w-full max-w-4xl px-4 pb-8 pt-8 sm:px-6">
                <CiteTools
                  {...pick(props, [
                    "isTranslating",
                    "onEditorOpen",
                    "onTranslationCancel",
                    "onTranslationRequest",
                    "identifier",
                  ])}
                />
                <div className="mt-2 flex items-center gap-3">
                  <StyleSelector
                    className="w-full sm:w-72"
                    citationStyle={props.citationStyle ?? ""}
                    citationStyles={
                      Array.isArray(props.citationStyles)
                        ? props.citationStyles
                        : []
                    }
                    onCitationStyleChanged={props.onCitationStyleChanged}
                  />
                  <ShadcnButton
                    variant="link"
                    size="sm"
                    className="ml-auto shrink-0 px-0 text-muted-foreground hover:text-foreground"
                    onClick={props.onEditorOpen}
                  >
                    <FormattedMessage
                      id="zbib.manualEntry"
                      defaultMessage="Manual entry"
                    />
                  </ShadcnButton>
                </div>
              </div>
            )}
            {showResult && (
              <div className="w-full max-w-4xl px-4 pb-8 sm:px-6">
                <div
                  role="region"
                  aria-label={resultLabel}
                  className="rounded-lg border bg-muted/30 p-3 sm:p-4"
                >
                  <Review
                    {...pick(props, [
                      "isTranslating",
                      "itemUnderReview",
                      "onReviewEdit",
                      "onReviewDelete",
                      "onReviewDismiss",
                      "styleHasBibliography",
                    ])}
                  />
                </div>
              </div>
            )}
            <BibliographySection
              titleAccessory={
                props.isReadOnly ? null : (
                  <BibliographyMenu
                    activeTitle={props.title}
                    activeCount={props.bibliography?.items?.length}
                    citationStyle={props.citationStyle}
                  />
                )
              }
              {...pick(props, [
                "bibliography",
                "bibliographyRendered",
                "bibliographyRenderedNodes",
                "citationStyle",
                "citationStyles",
                "copySingleState",
                "getCopyData",
                "isNoteStyle",
                "isNumericStyle",
                "isPrintMode",
                "isReadOnly",
                "isReady",
                "isSortedStyle",
                "getStoredCitationsCount",
                "localCitationsCount",
                "onCancelPrintMode",
                "onCitationCopyDialogOpen",
                "onCitationStyleChanged",
                "onCopySingle",
                "onDeleteCitations",
                "onDeleteEntry",
                "onDownloadFile",
                "onEditorOpen",
                "onReorderCitations",
                "onSaveToZoteroShow",
                "onTitleChanged",
                "onTranslationRequest",
                "styleHasBibliography",
                "title",
              ])}
            />
          </main>
        </div>

        <AdSlot />
        <StatusBar />
      </div>

      {props.messages.length > 0 && (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-3">
          {props.messages.map((message) => (
            <div
              key={message.id}
              className="pointer-events-auto w-full max-w-xl rounded-lg bg-background shadow-lg"
            >
              <Message
                {...message}
                {...pick(props, [
                  "onDismiss",
                  "onReadMore",
                  "onUndoDelete",
                  "onShowDuplicate",
                ])}
              />
            </div>
          ))}
        </div>
      )}

      <Fragment>
        <Confirmation
          isOpen={props.activeDialog === "CONFIRM_SENTENCE_CASE_STYLE"}
          onConfirm={props.onStyleSwitchConfirm}
          onCancel={props.onStyleSwitchCancel}
          title={intl.formatMessage({
            id: "zbib.confirmCase.title",
            defaultMessage: "Convert titles to sentence case",
          })}
          confirmLabel={intl.formatMessage({
            id: "zbib.confirmCase.confirm",
            defaultMessage: "OK, I’ll review titles",
          })}
        >
          <p>
            <FormattedMessage
              id="zbib.confirmCase.explanation"
              defaultMessage="The selected style uses sentence case for titles. We can convert titles automatically, but you may still need to fix proper nouns manually."
            />
          </p>

          <p>
            <FormattedMessage
              id="zbib.confirmCase.titleCaseExample"
              defaultMessage="<b>Title case (as entered):</b> <i>{ titleCaseExample }</i>"
              values={{ ...commonFormats, titleCaseExample }}
            />
          </p>
          <p>
            <FormattedMessage
              id="zbib.confirmCase.conversionExample"
              defaultMessage="<b>Automatic conversion:</b> <i>{ conversionExample }</i>"
              values={{ ...commonFormats, conversionExample }}
            />
          </p>
          <p>
            <FormattedMessage
              id="zbib.confirmCase.sentenceCaseExample"
              defaultMessage="<b>Sentence case (corrected):</b> <i>{ sentenceCaseExample }</i>"
              values={{ ...commonFormats, sentenceCaseExample }} //eslint-disable-line react/display-name
            />
          </p>
        </Confirmation>
        <Modal
          isOpen={props.activeDialog === "SAVE_TO_ZOTERO"}
          contentlabel={saveToZotero}
          onRequestClose={props.onSaveToZoteroHide}
          className={cx("modal modal-centered")}
        >
          <div className="modal-content" tabIndex={-1}>
            <div className="modal-header">
              <ShadcnButton
                variant="ghost"
                size="icon"
                onClick={props.onSaveToZoteroHide}
              >
                <X className="h-6 w-6 text-primary" aria-hidden="true" />
              </ShadcnButton>
            </div>
            <div className="modal-body">
              <p>
                <FormattedMessage
                  id="zbib.saveToZotero.message"
                  defaultMessage="After you’ve <a>installed Zotero and the Zotero Connector</a>, use the “Save to Zotero” button in your browser’s toolbar to export your bibliography."
                  values={{
                    a: (chunk) => (
                      <a
                        target="_blank"
                        rel="noopener noreferrer"
                        href="https://www.zotero.org/download/"
                      >
                        {chunk}
                      </a>
                    ), //eslint-disable-line react/display-name
                  }}
                />
              </p>
            </div>
          </div>
        </Modal>
        <CopyCitationDialog
          {...pick(props, [
            "activeDialog",
            "copyCitationState",
            "isNoteStyle",
            "isNumericStyle",
            "onCitationCopy",
            "onCitationCopyDialogClose",
            "onCitationModifierChange",
          ])}
        />
        {props.isReady && (
          <Editor
            {...pick(props, [
              "activeDialog",
              "editorItem",
              "meta",
              "onEditorClose",
              "onError",
              "onItemCreated",
              "onItemUpdate",
            ])}
          />
        )}
        <MultipleChoiceDialog
          {...pick(props, [
            "activeDialog",
            "isTranslatingMore",
            "moreItemsLink",
            "multipleChoiceItems",
            "onMultipleChoiceCancel",
            "onMultipleChoiceMore",
            "onMultipleChoiceSelect",
          ])}
        />
        <StyleInstaller
          {...pick(props, [
            "activeDialog",
            "citationStyle",
            "citationStyles",
            "isStylesDataLoading",
            "onStyleInstallerCancel",
            "onStyleInstallerDelete",
            "onStyleInstallerSelect",
            "stylesData",
          ])}
        />
        <ConfirmAddDialog
          {...pick(props, [
            "activeDialog",
            "onConfirmAddCancel",
            "onConfirmAddConfirm",
            "incomingStyle",
            "itemToConfirm",
            "selectedStyle",
          ])}
        />
        <MultipleItemDialog
          {...pick(props, [
            "activeDialog",
            "multipleItems",
            "multipleChoiceItems",
            "onMultipleItemsCancel",
            "onMultipleItemsSelect",
          ])}
        />
      </Fragment>
    </div>
  );
};

ZBib.propTypes = {
  activeDialog: PropTypes.string,
  bibliography: PropTypes.object,
  citationHtml: PropTypes.string,
  citationToCopy: PropTypes.string,
  errorMessage: PropTypes.string,
  isConfirmingStyleSwitch: PropTypes.bool,
  isReadOnly: PropTypes.bool,
  isReady: PropTypes.bool,
  isSaveToZoteroVisible: PropTypes.bool,
  isTranslating: PropTypes.bool,
  itemUnderReview: PropTypes.object,
  itemUnderReviewBibliography: PropTypes.object,
  lastDeletedItem: PropTypes.object,
  messages: PropTypes.array.isRequired,
  onCitationCopy: PropTypes.func.isRequired,
  onCitationModifierChange: PropTypes.func.isRequired,
  onDismiss: PropTypes.func.isRequired,
  onGetStartedClick: PropTypes.func,
  onBibliographyClick: PropTypes.func.isRequired,
  onAddCitationClick: PropTypes.func.isRequired,
  onReadMore: PropTypes.func.isRequired,
  onSaveToZoteroHide: PropTypes.func.isRequired,
  onStyleSwitchCancel: PropTypes.func.isRequired,
  onStyleSwitchConfirm: PropTypes.func.isRequired,
  onUndoDelete: PropTypes.func.isRequired,
};

export default memo(ZBib);
