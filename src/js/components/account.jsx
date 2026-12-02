import { memo, useCallback, useState, useSyncExternalStore } from "react";
import PropTypes from "prop-types";
import cx from "classnames";
import { FormattedMessage, FormattedRelativeTime, useIntl } from "react-intl";
import {
  AlertCircle,
  Cloud,
  CloudOff,
  LoaderCircle,
  LogOut,
  RefreshCw,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import { Button as ShadcnButton } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import Confirmation from "./confirmation";
import {
  deleteAccount,
  dismissSyncError,
  getSyncState,
  signIn,
  signOut,
  subscribeSync,
  syncNow,
} from "../sync";
import { OWNER } from "./site/network";

export const useSyncState = () => useSyncExternalStore(subscribeSync, getSyncState);

const AppleLogo = (props) => (
  <svg viewBox="0 0 814 1000" aria-hidden="true" fill="currentColor" {...props}>
    <path d="M788 341c-6 4-108 62-108 190 0 148 130 201 134 202-1 3-21 72-69 142-43 62-88 124-156 124s-86-40-165-40c-77 0-104 41-167 41s-106-57-156-127C43 791 0 674 0 563c0-178 116-272 230-272 61 0 111 40 149 40 37 0 94-42 163-42 26 0 120 2 182 90zM554 157c29-34 49-81 49-128 0-7-1-13-2-19-47 2-102 31-136 70-26 30-51 77-51 125 0 7 1 14 2 16 3 1 8 1 13 1 42 0 95-28 125-65z" />
  </svg>
);

const GoogleLogo = (props) => (
  <svg viewBox="0 0 48 48" aria-hidden="true" {...props}>
    <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" />
    <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
    <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
  </svg>
);

const SignInDialog = ({ isOpen, onOpenChange, providers }) => {
  const [pending, setPending] = useState(null);
  const [error, setError] = useState(null);

  const handleSignIn = useCallback(
    async (provider) => {
      setPending(provider);
      setError(null);
      try {
        await signIn(provider);
        if (provider === "anonymous") {
          onOpenChange(false);
        }
      } catch (e) {
        setError(e.message);
      } finally {
        // Apple and Google leave the page; this only matters if they didn't
        setPending(null);
      }
    },
    [onOpenChange],
  );

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>
            <FormattedMessage id="zbib.account.signInTitle" defaultMessage="Sign in to sync" />
          </DialogTitle>
          <DialogDescription>
            <FormattedMessage
              id="zbib.account.signInDescription"
              defaultMessage="Your bibliographies are backed up to your account and show up on every device where you sign in. Without an account they stay in this browser only."
            />
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2">
          {providers.includes("apple") && (
            <ShadcnButton
              className="h-10 gap-2 bg-black text-white hover:bg-black/85 dark:bg-white dark:text-black dark:hover:bg-white/85"
              onClick={() => handleSignIn("apple")}
              disabled={pending !== null}
            >
              {pending === "apple" ? (
                <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <AppleLogo className="size-4" />
              )}
              <FormattedMessage id="zbib.account.apple" defaultMessage="Continue with Apple" />
            </ShadcnButton>
          )}
          {providers.includes("google") && (
            <ShadcnButton
              variant="outline"
              className="h-10 gap-2"
              onClick={() => handleSignIn("google")}
              disabled={pending !== null}
            >
              {pending === "google" ? (
                <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <GoogleLogo className="size-4" />
              )}
              <FormattedMessage id="zbib.account.google" defaultMessage="Continue with Google" />
            </ShadcnButton>
          )}
          {providers.includes("anonymous") && (
            <ShadcnButton
              variant="secondary"
              className="h-10 gap-2"
              onClick={() => handleSignIn("anonymous")}
              disabled={pending !== null}
            >
              <UserRound className="size-4" aria-hidden="true" />
              Test sign-in (development only)
            </ShadcnButton>
          )}
        </div>
        {error && (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        )}
        <p className="text-xs text-muted-foreground">
          <FormattedMessage
            id="zbib.account.fineprint"
            defaultMessage="Your account holds your name, email address and bibliographies, plus the browser and IP address of each sign-in. You can delete it at any time. <a>Privacy policy</a>"
            values={{
              a: (chunks) => (
                <a
                  href={OWNER.privacy}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2 hover:text-foreground"
                >
                  {chunks}
                </a>
              ),
            }}
          />
        </p>
      </DialogContent>
    </Dialog>
  );
};

SignInDialog.propTypes = {
  isOpen: PropTypes.bool,
  onOpenChange: PropTypes.func.isRequired,
  providers: PropTypes.array.isRequired,
};

// One line on how sync is going
export const SyncStatusText = ({ sync }) => {
  if (sync.status === "syncing") {
    return <FormattedMessage id="zbib.sync.syncing" defaultMessage="Syncing…" />;
  }
  if (sync.status === "offline") {
    return (
      <FormattedMessage id="zbib.sync.offline" defaultMessage="Offline, will sync when back online" />
    );
  }
  if (sync.status === "error") {
    return <FormattedMessage id="zbib.sync.error" defaultMessage="Couldn’t sync, trying again soon" />;
  }
  if (sync.rejected?.length) {
    return (
      <span
        title={sync.rejected
          .map((r) => `${r.title || "Untitled bibliography"}: ${r.message}`)
          .join("\n")}
      >
        <FormattedMessage
          id="zbib.sync.rejected"
          defaultMessage="{count, plural, one {# bibliography} other {# bibliographies}} couldn’t sync"
          values={{ count: sync.rejected.length }}
        />
      </span>
    );
  }
  if (sync.lastSyncedAt) {
    const seconds = Math.round((sync.lastSyncedAt - Date.now()) / 1000);
    return seconds > -60 ? (
      <FormattedMessage id="zbib.sync.justNow" defaultMessage="Synced just now" />
    ) : (
      <FormattedMessage
        id="zbib.sync.at"
        defaultMessage="Synced {time}"
        values={{
          time: (
            <FormattedRelativeTime
              value={Math.round(seconds / 60)}
              unit="minute"
              numeric="auto"
              updateIntervalInSeconds={60}
            />
          ),
        }}
      />
    );
  }
  return <FormattedMessage id="zbib.sync.on" defaultMessage="Sync is on" />;
};

SyncStatusText.propTypes = { sync: PropTypes.object.isRequired };

export const SyncIcon = ({ sync, className }) => {
  const Icon =
    sync.status === "syncing"
      ? RefreshCw
      : sync.status === "offline" || sync.status === "error"
        ? CloudOff
        : Cloud;
  return (
    <Icon
      className={cx(className, {
        "animate-spin motion-reduce:animate-none": sync.status === "syncing",
        "text-destructive": sync.status === "error",
      })}
      aria-hidden="true"
    />
  );
};

SyncIcon.propTypes = { className: PropTypes.string, sync: PropTypes.object.isRequired };

const Avatar = ({ user, className }) =>
  user.image ? (
    <img
      src={user.image}
      alt=""
      referrerPolicy="no-referrer"
      className={cx("shrink-0 rounded-full object-cover", className)}
    />
  ) : (
    <span
      className={cx(
        "flex shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary",
        className,
      )}
      aria-hidden="true"
    >
      {(user.name || user.email || "?").trim().charAt(0).toUpperCase()}
    </span>
  );

Avatar.propTypes = { className: PropTypes.string, user: PropTypes.object.isRequired };

const useAccountActions = () => {
  const [isSignInOpen, setIsSignInOpen] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  const handleDelete = useCallback(async () => {
    setIsConfirmingDelete(false);
    try {
      await deleteAccount();
    } catch (e) {
      setDeleteError(e.code === "REAUTHENTICATE" ? "reauthenticate" : e.message);
    }
  }, []);

  return {
    isSignInOpen,
    setIsSignInOpen,
    isConfirmingDelete,
    setIsConfirmingDelete,
    deleteError,
    setDeleteError,
    handleDelete,
  };
};

const AccountDialogs = ({ sync, actions }) => {
  const intl = useIntl();
  return (
    <>
      <SignInDialog
        isOpen={actions.isSignInOpen}
        onOpenChange={actions.setIsSignInOpen}
        providers={sync.providers}
      />
      <Confirmation
        isOpen={actions.isConfirmingDelete}
        onCancel={() => actions.setIsConfirmingDelete(false)}
        onConfirm={actions.handleDelete}
        title={intl.formatMessage({
          id: "zbib.account.deleteTitle",
          defaultMessage: "Delete your account?",
        })}
        confirmLabel={intl.formatMessage({
          id: "zbib.account.deleteConfirm",
          defaultMessage: "Delete account",
        })}
      >
        <p>
          <FormattedMessage
            id="zbib.account.deletePrompt"
            defaultMessage="This deletes your account and the bibliographies stored in it, so other devices stop syncing. The bibliographies in this browser stay here. This can’t be undone."
          />
        </p>
      </Confirmation>
      <Confirmation
        isOpen={actions.deleteError !== null}
        onCancel={() => actions.setDeleteError(null)}
        onConfirm={() => {
          if (actions.deleteError === "reauthenticate") {
            actions.setDeleteError(null);
            signOut().finally(() => actions.setIsSignInOpen(true));
          } else {
            actions.setDeleteError(null);
          }
        }}
        title={intl.formatMessage({
          id: "zbib.account.deleteFailedTitle",
          defaultMessage: "Couldn’t delete your account",
        })}
        confirmLabel={
          actions.deleteError === "reauthenticate"
            ? intl.formatMessage({
                id: "zbib.account.signInAgain",
                defaultMessage: "Sign in again",
              })
            : "OK"
        }
      >
        <p>
          {actions.deleteError === "reauthenticate" ? (
            <FormattedMessage
              id="zbib.account.reauthenticate"
              defaultMessage="For your security, sign in again, then delete your account."
            />
          ) : (
            actions.deleteError
          )}
        </p>
      </Confirmation>
    </>
  );
};

AccountDialogs.propTypes = {
  actions: PropTypes.object.isRequired,
  sync: PropTypes.object.isRequired,
};

const AccountMenuItems = ({ sync, actions }) => (
  <>
    <DropdownMenuLabel className="flex min-w-0 flex-col font-normal">
      <span className="truncate text-sm font-medium">{sync.user.name}</span>
      {sync.user.email && (
        <span className="truncate text-xs text-muted-foreground">{sync.user.email}</span>
      )}
    </DropdownMenuLabel>
    <DropdownMenuSeparator />
    <DropdownMenuItem onClick={() => syncNow()} disabled={sync.status === "syncing"}>
      <RefreshCw className="size-4" aria-hidden="true" />
      <FormattedMessage id="zbib.account.syncNow" defaultMessage="Sync now" />
    </DropdownMenuItem>
    <DropdownMenuItem onClick={() => signOut()}>
      <LogOut className="size-4" aria-hidden="true" />
      <FormattedMessage id="zbib.account.signOut" defaultMessage="Sign out" />
    </DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem
      className="text-destructive focus:text-destructive"
      onClick={() => actions.setIsConfirmingDelete(true)}
    >
      <Trash2 className="size-4" aria-hidden="true" />
      <FormattedMessage id="zbib.account.delete" defaultMessage="Delete account…" />
    </DropdownMenuItem>
  </>
);

AccountMenuItems.propTypes = AccountDialogs.propTypes;

const SignInError = ({ error }) =>
  error ? (
    <div className="mb-1 flex items-start gap-1.5 rounded-md bg-destructive/10 px-2 py-1.5 text-xs text-destructive" role="alert">
      <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
      <span className="flex-1">
        <FormattedMessage
          id="zbib.account.signInFailed"
          defaultMessage="Sign-in didn’t work ({error}). Please try again."
          values={{ error }}
        />
      </span>
      <button type="button" onClick={dismissSyncError} aria-label="Dismiss" className="hover:opacity-70">
        <X className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  ) : null;

SignInError.propTypes = { error: PropTypes.string };

// The account area at the bottom of the sidebar
const AccountPanelComponent = () => {
  const sync = useSyncState();
  const actions = useAccountActions();

  if (!sync.enabled) {
    return null;
  }

  return (
    <div className="shrink-0 border-t p-2">
      {!sync.user && <SignInError error={sync.error} />}
      {sync.user ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-muted"
            >
              <Avatar user={sync.user} className="size-7" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-medium">{sync.user.name}</span>
                <span className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                  <SyncIcon sync={sync} className="size-3 shrink-0" />
                  <SyncStatusText sync={sync} />
                </span>
              </span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" side="top" className="w-60">
            <AccountMenuItems sync={sync} actions={actions} />
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <button
          type="button"
          onClick={() => actions.setIsSignInOpen(true)}
          disabled={sync.status === "loading"}
          className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-muted disabled:opacity-50"
        >
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
            <Cloud className="size-4" aria-hidden="true" />
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-sm font-medium">
              <FormattedMessage id="zbib.account.signInTitle" defaultMessage="Sign in to sync" />
            </span>
            <span className="truncate text-xs text-muted-foreground">
              <FormattedMessage
                id="zbib.account.signInSubtitle"
                defaultMessage="Back up and use on all your devices"
              />
            </span>
          </span>
        </button>
      )}
      <AccountDialogs sync={sync} actions={actions} />
    </div>
  );
};

// A compact account button for the header below the large breakpoint
const AccountButtonComponent = () => {
  const intl = useIntl();
  const sync = useSyncState();
  const actions = useAccountActions();

  if (!sync.enabled) {
    return null;
  }

  const signInLabel = intl.formatMessage({
    id: "zbib.account.signInTitle",
    defaultMessage: "Sign in to sync",
  });

  return (
    <>
      {sync.user ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <ShadcnButton
              variant="ghost"
              size="icon"
              aria-label={intl.formatMessage({
                id: "zbib.account.menu",
                defaultMessage: "Account",
              })}
            >
              <Avatar user={sync.user} className="size-6" />
            </ShadcnButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            <AccountMenuItems sync={sync} actions={actions} />
            <DropdownMenuSeparator />
            <div className="flex items-center gap-1.5 px-2 py-1.5 text-xs text-muted-foreground">
              <SyncIcon sync={sync} className="size-3" />
              <SyncStatusText sync={sync} />
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <ShadcnButton
          variant="ghost"
          size="icon"
          className="text-muted-foreground hover:text-foreground"
          onClick={() => actions.setIsSignInOpen(true)}
          aria-label={signInLabel}
          title={signInLabel}
        >
          <Cloud className="size-5" aria-hidden="true" />
        </ShadcnButton>
      )}
      <AccountDialogs sync={sync} actions={actions} />
    </>
  );
};

export const AccountPanel = memo(AccountPanelComponent);
export const AccountButton = memo(AccountButtonComponent);
