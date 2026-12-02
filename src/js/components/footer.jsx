import { memo } from "react";
import PropTypes from "prop-types";
import { FormattedMessage } from "react-intl";
import { HardDrive } from "lucide-react";
import { OWNER } from "./site/network";
import { SyncIcon, SyncStatusText, useSyncState } from "./account";
import { SiteFooter } from "./site/site-footer";

// The shared Mick Schroeder footer; privacy and terms live on www.mickschroeder.com.
const Footer = () => (
  <div className="w-full">
    <SiteFooter
      current="https://cite.mickschroeder.com"
      since={2020}
      code="https://github.com/mick-schroeder/cite.mickschroeder.com"
    >
      <p>Forked from ZoteroBib © 2018 Corporation for Digital Scholarship</p>
      <p className="max-w-xl leading-snug">
        License: GNU AGPL. This program is free software: you can redistribute
        it and/or modify it under the terms of the GNU Affero General Public
        License as published by the Free Software Foundation. It is distributed
        in the hope that it will be useful, but WITHOUT ANY WARRANTY; without
        even the implied warranty of MERCHANTABILITY or FITNESS FOR A
        PARTICULAR PURPOSE.
      </p>
    </SiteFooter>
  </div>
);

export default memo(Footer);

// The app's slim bottom bar: where the data lives, and the legal links.
// The full footer is in the guide.
const StorageStatus = () => {
  const sync = useSyncState();
  if (sync.user) {
    return (
      <>
        <SyncIcon sync={sync} className="size-3.5 shrink-0" />
        <SyncStatusText sync={sync} />
      </>
    );
  }
  return (
    <>
      <HardDrive className="size-3.5 shrink-0" aria-hidden="true" />
      <FormattedMessage
        id="zbib.status.local"
        defaultMessage="Saved in this browser"
      />
    </>
  );
};

export const StatusBar = memo(({ onGuideClick }) => (
  <footer className="flex h-9 shrink-0 items-center gap-4 border-t bg-muted/30 px-3 text-xs text-muted-foreground lg:px-4">
    <span className="flex min-w-0 items-center gap-1.5 truncate">
      <StorageStatus />
    </span>
    <span className="ml-auto flex shrink-0 items-center gap-3">
      <button
        type="button"
        onClick={onGuideClick}
        className="hidden hover:text-foreground sm:inline"
      >
        <FormattedMessage id="zbib.about" defaultMessage="About" />
      </button>
      <a href={OWNER.privacy} className="no-underline hover:text-foreground">
        <FormattedMessage id="zbib.status.privacy" defaultMessage="Privacy" />
      </a>
      <a href={OWNER.url} className="no-underline hover:text-foreground">
        © {OWNER.name}
      </a>
    </span>
  </footer>
));

StatusBar.displayName = "StatusBar";
StatusBar.propTypes = {
  onGuideClick: PropTypes.func,
};
