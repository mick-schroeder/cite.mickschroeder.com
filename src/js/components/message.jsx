import { memo, useCallback } from "react";
import PropTypes from "prop-types";
import cx from "classnames";
import {
  X,
  Info,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
} from "lucide-react";
import { Button as ShadcnButton } from "./ui/button";

const Message = ({
  action,
  id,
  message,
  kind,
  href,
  onDismiss,
  onReadMore,
  onShowDuplicate,
  onUndoDelete,
}) => {
  let category;
  const htmlID = `message-${id}`;

  switch (kind) {
    case "UNDO_DELETE":
      category = "warning";
      break;
    case "FIRST_CITATION":
      category = "success";
      break;
    case "ERROR":
      category = "error";
      break;
    case "DUPLICATE":
      category = "warning";
      break;
    default:
      category = "info";
      break;
  }

  const handleAction = useCallback(
    (ev) => {
      switch (kind) {
        case "WELCOME_MESSAGE":
          onReadMore(ev);
          break;
        case "UNDO_DELETE":
          onUndoDelete();
          break;
        case "DUPLICATE":
          onShowDuplicate(ev);
          break;
      }
    },
    [kind, onReadMore, onShowDuplicate, onUndoDelete],
  );

  const handleDismiss = useCallback(() => {
    onDismiss(id);
  }, [id, onDismiss]);

  const Icon = {
    info: Info,
    success: CheckCircle2,
    warning: AlertTriangle,
    error: AlertOctagon,
  }[category];
  const tone = {
    info: "border-border bg-card text-foreground [&_svg.msg-icon]:text-primary",
    success:
      "border-primary/30 bg-primary/5 text-foreground [&_svg.msg-icon]:text-primary",
    warning:
      "border-amber-500/40 bg-amber-500/10 text-foreground [&_svg.msg-icon]:text-amber-600 dark:[&_svg.msg-icon]:text-amber-400",
    error:
      "border-destructive/40 bg-destructive/10 text-foreground [&_svg.msg-icon]:text-destructive",
  }[category];
  const categoryLabel = {
    info: "Information",
    success: "Success",
    warning: "Warning",
    error: "Error",
  }[category];

  return (
    <div
      className={cx(
        "message flex items-center gap-3 rounded-lg border px-3 py-2 text-sm",
        tone,
      )}
      aria-live="polite"
      aria-labelledby={htmlID}
      role={category === "error" ? "alert" : "status"}
    >
      <Icon className="msg-icon size-4 shrink-0" aria-hidden="true" />
      <span className="sr-only">{categoryLabel}: </span>
      <div id={htmlID} className="min-w-0 flex-1">
        {message}
      </div>
      {action &&
        (href ? (
          <ShadcnButton
            asChild
            size="sm"
            variant="ghost"
            className="h-7 shrink-0 px-2"
          >
            <a href={href}>{action}</a>
          </ShadcnButton>
        ) : (
          <ShadcnButton
            variant="ghost"
            size="sm"
            onClick={handleAction}
            className="h-7 shrink-0 px-2"
          >
            {action}
          </ShadcnButton>
        ))}
      <ShadcnButton
        title="Dismiss"
        variant="ghost"
        size="icon"
        className="size-7 shrink-0 text-muted-foreground hover:text-foreground"
        onClick={handleDismiss}
        aria-label="Dismiss message"
      >
        <X className="size-4" aria-hidden="true" />
      </ShadcnButton>
    </div>
  );
};

Message.propTypes = {
  id: PropTypes.number,
  action: PropTypes.string,
  href: PropTypes.string,
  kind: PropTypes.oneOf([
    "DUPLICATE",
    "ERROR",
    "FIRST_CITATION",
    "INFO",
    "UNDO_DELETE",
    "WELCOME_MESSAGE",
  ]).isRequired,
  message: PropTypes.oneOfType([PropTypes.string, PropTypes.element]),
  onDismiss: PropTypes.func.isRequired,
  onReadMore: PropTypes.func,
  onUndoDelete: PropTypes.func,
  onShowDuplicate: PropTypes.func,
};

export default memo(Message);
