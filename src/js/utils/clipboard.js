import copy from "copy-to-clipboard";

// Like web-common's `copyWithHtml`, but can also include an RTF flavor. `copy` uses either
// `navigator.clipboard` (onCopy receives a replaceable ClipboardItem) or `execCommand` (onCopy
// receives a mutable DataTransfer). Browsers don't accept `text/rtf` in a ClipboardItem, so RTF is
// only added in the DataTransfer case.
const copyWithFormats = (plainText, { html, rtf } = {}) =>
  copy(plainText, {
    format: "text/html",
    onCopy: (clipboardDataOrItem) => {
      if (clipboardDataOrItem instanceof DataTransfer) {
        clipboardDataOrItem.setData("text/plain", plainText);
        if (html) {
          clipboardDataOrItem.setData("text/html", html);
        }
        if (rtf) {
          clipboardDataOrItem.setData("text/rtf", rtf);
        }
      } else {
        return new ClipboardItem({
          "text/plain": new Blob([plainText], { type: "text/plain" }),
          ...(html && { "text/html": new Blob([html], { type: "text/html" }) }),
        });
      }
    },
  });

export { copyWithFormats };
