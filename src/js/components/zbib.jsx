import { Fragment, memo, useCallback, useEffect, useState } from "react";
import PropTypes from "prop-types";
import cx from "classnames";
import { useIntl, FormattedMessage } from "react-intl";
import { Button as ShadcnButton } from "./ui/button";
import { Dialog, DialogContent, DialogTitle } from "./ui/dialog";
import { X } from "lucide-react";
import { pick } from "web-common/utils";
import AdSlot from "./ad-slot";
import BibliographySection from "./bibliographySection";
import {
  BibliographyMenu,
  GuideMenu,
  GUIDE_PAGES,
} from "./bibliography-switcher";
import CiteTools from "./cite-tools";
import ConfirmAddDialog from "./confirm-add-dialog";
import Confirmation from "./confirmation";
import CopyCitationDialog from "./copy-citation-dialog";
import Editor from "./editor";
import { StatusBar } from "./footer";
import GuidePane from "./guide-pane";
import Navigation from "./navigation";
import { AccountButton } from "./account";
import Message from "./message";
import Modal from "./modal";
import MultipleChoiceDialog from "./multiple-choice-dialog";
import MultipleItemDialog from "./multiple-items-dialog";
import Review from "./review";
import { SiteBar } from "./site/site-bar";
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
  const guideLabel = intl.formatMessage({
    id: "zbib.guide.title",
    defaultMessage: "Guide",
  });
  const className = {
    "zotero-bib-container": true,
    "read-only": props.isReadOnly,
    write: !props.isReadOnly,
    welcome: props.messages.some((m) => m.kind === "WELCOME_MESSAGE"),
  };

  const showResult =
    !props.isReadOnly && (props.isTranslating || props.itemUnderReview);

  // Examples, about and help open in the detail pane on the right, where a
  // lookup's result shows; a lookup takes the pane over.
  const [guidePage, setGuidePage] = useState(() => {
    const hash = window.location.hash.slice(1);
    return GUIDE_PAGES.includes(hash)
      ? hash
      : ["examples", "faq"].includes(hash)
        ? "help"
        : null;
  });
  // A section within the page to show, like an FAQ answer
  const [guideAnchor, setGuideAnchor] = useState(null);
  const openGuide = useCallback((page, anchor = null) => {
    // Examples and the FAQ are sections of the help page
    if (page === "examples" || page === "faq") {
      anchor = anchor || page;
      page = "help";
    }
    setGuidePage(page);
    setGuideAnchor(anchor);
    if (page && window.matchMedia("(max-width: 1023px)").matches) {
      // Below the large breakpoint the pane sits above the bibliography
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);
  const closeGuide = useCallback(() => setGuidePage(null), []);

  // Links to the FAQ anywhere in the app ("/faq#where-is-my-bibliography-
  // stored") open it in the pane rather than leaving the app
  useEffect(() => {
    const handleClick = (ev) => {
      const link = ev.target.closest?.("a[href]");
      if (
        !link ||
        ev.defaultPrevented ||
        ev.button !== 0 ||
        ev.metaKey ||
        ev.ctrlKey ||
        ev.shiftKey ||
        link.target === "_blank"
      ) {
        return;
      }
      const url = new URL(link.href, window.location.href);
      if (
        url.origin === window.location.origin &&
        /^\/faq(\.html)?\/?$/.test(url.pathname)
      ) {
        ev.preventDefault();
        openGuide("faq", url.hash.slice(1) || null);
      }
    };
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [openGuide]);
  useEffect(() => {
    if (showResult) {
      setGuidePage(null);
    }
  }, [showResult]);
  const { onReadMore } = props;
  const handleReadMore = useCallback(
    (ev) => {
      onReadMore(ev);
      openGuide("about");
    },
    [onReadMore, openGuide],
  );
  const handleGetStarted = useCallback(() => {
    closeGuide();
    document.querySelector(".id-input")?.focus();
  }, [closeGuide]);

  return (
    <div
      className={cx(className, "flex min-h-dvh w-full flex-col bg-background")}
    >
      <SiteBar current="https://cite.mickschroeder.com" className="shrink-0" />
      <div className="page-column" google-side-rail-overlap="false">
        <header className="w-full shrink-0">
          <Navigation
            accessory={
              <>
                <GuideMenu
                  guidePage={guidePage}
                  onGuidePageChange={openGuide}
                />
                <AccountButton />
              </>
            }
          />
        </header>

        <div className="zotero-bib-inner flex min-h-0 flex-1 flex-col">
          <div className="px-4 pt-8 sm:px-6 sm:pt-12">
            <h1 className="text-[clamp(3.25rem,11vw,6rem)] font-extrabold leading-[0.82] tracking-[-0.055em] min-[1200px]:text-[min(6rem,7vw)]">
              <span className="mb-[0.3em] block text-[clamp(1.5rem,4vw,2.25rem)] font-bold leading-none tracking-[-0.03em]">
                Mick Schroeder’s
              </span>{" "}
              <FormattedMessage
                id="zbib.brand.product"
                defaultMessage="Citation Generator"
              />
            </h1>
            <p className="mt-4 text-balance text-xl font-medium text-muted-foreground sm:text-2xl">
              <FormattedMessage
                id="zbib.brand.tagline"
                defaultMessage="Generate free citations and tidy PDF filenames."
              />
            </p>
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

      <Dialog
        open={Boolean(guidePage)}
        onOpenChange={(open) => !open && closeGuide()}
      >
        <DialogContent
          showCloseButton={false}
          aria-describedby={undefined}
          className="flex h-[min(85dvh,52rem)] max-w-[calc(100%-1rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-3xl"
        >
          <DialogTitle className="sr-only">{guideLabel}</DialogTitle>
          {guidePage && (
            <GuidePane
              page={guidePage}
              anchor={guideAnchor}
              onPageChange={openGuide}
              onClose={closeGuide}
              onGetStartedClick={handleGetStarted}
            />
          )}
        </DialogContent>
      </Dialog>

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
                  "onUndoDelete",
                  "onShowDuplicate",
                ])}
                onReadMore={handleReadMore}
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
  onHelpClick: PropTypes.func.isRequired,
  onAboutClick: PropTypes.func.isRequired,
  onExamplesClick: PropTypes.func.isRequired,
  onBibliographyClick: PropTypes.func.isRequired,
  onAddCitationClick: PropTypes.func.isRequired,
  onReadMore: PropTypes.func.isRequired,
  onSaveToZoteroHide: PropTypes.func.isRequired,
  onStyleSwitchCancel: PropTypes.func.isRequired,
  onStyleSwitchConfirm: PropTypes.func.isRequired,
  onUndoDelete: PropTypes.func.isRequired,
};

export default memo(ZBib);
