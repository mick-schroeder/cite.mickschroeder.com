import { memo } from "react";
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

// The page footer: the shared Mick Schroeder footer, like the other sites. The
// full license text is on the About page.
export const StatusBar = memo(() => (
  <div className="mx-auto mt-16 w-full max-w-4xl px-4">
    <SiteFooter
      current="https://cite.mickschroeder.com"
      since={2020}
      code="https://github.com/mick-schroeder/cite.mickschroeder.com"
    >
      <p>
        Forked from ZoteroBib © 2018 Corporation for Digital Scholarship.
        Licensed under the GNU AGPL.
      </p>
    </SiteFooter>
  </div>
));

StatusBar.displayName = "StatusBar";
