import copy from "copy-to-clipboard";
import PropTypes from "prop-types";
import { useCallback, useEffect, useRef, useState, memo } from "react";
import { FormattedMessage } from "react-intl";
import { Button as ShadcnButton } from "./ui/button";
import {
  Check,
  ChevronDown,
  ClipboardCopy,
  Download,
  FileDown,
  Library,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { copyWithHtml } from "web-common/utils";

import exportFormats from "../constants/export-formats";

const getFormatIcon = (format, cfg) => {
  if (cfg?.isCopyable)
    return <ClipboardCopy className="h-4 w-4" aria-hidden="true" />;
  if (format === "zotero")
    return <Library className="h-4 w-4" aria-hidden="true" />;
  return <FileDown className="h-4 w-4" aria-hidden="true" />;
};

const ExportTools = (props) => {
  const { getCopyData, itemCount, onDownloadFile } = props;
  const [clipboardConfirmations, setClipboardConfirmations] = useState({});

  const handleClipboardSuccess = useCallback((format) => {
    setClipboardConfirmations((prev) => {
      if (prev[format]) return prev; // already showing
      const next = { ...prev, [format]: true };
      setTimeout(() => {
        setClipboardConfirmations((p) => ({ ...p, [format]: false }));
      }, 1200);
      return next;
    });
  }, []);

  const copyToClipboard = useCallback(
    async (format /*, isTopLevelButton*/) => {
      const text = await getCopyData(format);
      const result =
        exportFormats[format].include === "html"
          ? await copyWithHtml(text, await getCopyData("html"))
          : await copy(text);
      if (result) {
        handleClipboardSuccess(format);
      }
    },
    [getCopyData, handleClipboardSuccess],
  );

  const handleCopyFormat = useCallback(
    async (format) => {
      copyToClipboard(format);
    },
    [copyToClipboard],
  );

  const handleDownloadFormat = useCallback(
    async (format) => {
      onDownloadFile(format);
    },
    [onDownloadFile],
  );

  const isCopied = clipboardConfirmations["plain"];

  const isEmpty = itemCount === 0;
  const otherFormats = Object.keys(exportFormats).filter((f) => f !== "plain");

  return (
    <div className="export-tools flex items-center gap-1">
      <ShadcnButton
        size="sm"
        disabled={isEmpty}
        onClick={() => handleCopyFormat("plain")}
        data-format="plain"
        className="clipboard-trigger gap-1.5"
        aria-live="polite"
      >
        {isCopied ? (
          <Check className="size-4" aria-hidden="true" />
        ) : (
          <ClipboardCopy className="size-4" aria-hidden="true" />
        )}
        {isCopied ? (
          <FormattedMessage
            id="zbib.export.copiedFeedback"
            defaultMessage="Copied"
          />
        ) : (
          <FormattedMessage id="zbib.export.copy" defaultMessage="Copy" />
        )}
      </ShadcnButton>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <ShadcnButton
            size="sm"
            variant="outline"
            disabled={isEmpty}
            className="gap-1.5"
          >
            <Download className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">
              <FormattedMessage id="zbib.export.menu" defaultMessage="Export" />
            </span>
            <ChevronDown className="size-3.5 opacity-60" aria-hidden="true" />
          </ShadcnButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          {otherFormats.map((format) => {
            const cfg = exportFormats[format];
            const copied = !!clipboardConfirmations[format];
            return (
              <DropdownMenuItem
                key={format}
                data-format={format}
                onClick={() =>
                  cfg.isCopyable
                    ? handleCopyFormat(format)
                    : handleDownloadFormat(format)
                }
              >
                {getFormatIcon(format, cfg)}
                {copied ? (
                  <FormattedMessage
                    id="zbib.export.copiedFeedback"
                    defaultMessage="Copied"
                  />
                ) : (
                  cfg.label
                )}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

ExportTools.propTypes = {
  getCopyData: PropTypes.func.isRequired,
  isReadOnly: PropTypes.bool,
  itemCount: PropTypes.number,
  onDownloadFile: PropTypes.func.isRequired,
};

export default memo(ExportTools);
