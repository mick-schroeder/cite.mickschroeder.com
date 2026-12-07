import { memo, useEffect, useState } from "react";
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
        even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR
        PURPOSE.
      </p>
    </SiteFooter>
  </div>
);

export default memo(Footer);

const onGoogleConsent = (callback) => {
  window.googlefc = window.googlefc || {};
  window.googlefc.callbackQueue = window.googlefc.callbackQueue || [];
  window.googlefc.callbackQueue.push(callback);
};

// Reopens Google's consent message. Shown only where there is one to reopen: EU
// rules apply to the visitor, and no ad blocker stopped Google's script. Never
// on the FAQ, which doesn't load AdSense.
const PrivacyChoices = () => {
  const [available, setAvailable] = useState(false);

  useEffect(() => {
    onGoogleConsent({
      CONSENT_API_READY: () =>
        window.__tcfapi?.("addEventListener", 2, (data, success) => {
          if (success && data.gdprApplies) {
            setAvailable(true);
          }
        }),
    });
  }, []);

  return available ? (
    <button
      type="button"
      className="w-fit underline hover:text-foreground"
      onClick={() =>
        onGoogleConsent(() => window.googlefc.showRevocationMessage?.())
      }
    >
      Privacy and cookie settings
    </button>
  ) : null;
};

// The page footer: the shared Mick Schroeder footer, like the other sites. The
// full license text is on the About page.
export const StatusBar = memo(() => (
  <div className="mt-16 px-4 sm:px-6">
    <SiteFooter
      current="https://cite.mickschroeder.com"
      since={2020}
      code="https://github.com/mick-schroeder/cite.mickschroeder.com"
    >
      <p>
        Forked from ZoteroBib © 2018 Corporation for Digital Scholarship.
        Licensed under the GNU AGPL.
      </p>
      <PrivacyChoices />
    </SiteFooter>
  </div>
));

StatusBar.displayName = "StatusBar";
