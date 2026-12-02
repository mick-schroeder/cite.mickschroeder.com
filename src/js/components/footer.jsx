import { memo } from "react";
import { SiteFooter } from "./site/site-footer";

// The shared Mick Schroeder footer; privacy and terms live on www.mickschroeder.com.
const Footer = () => (
  <div className="mx-auto w-full max-w-5xl px-4">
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
