import "./wdyr";
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import SmoothScroll from "smooth-scroll";
import ZoteroBibComponent from "./bib-component";
import { StatusBar } from "./components/footer";
import { SiteBar } from "./components/site/site-bar";

// required for Safari 10.1
import "@formatjs/intl-getcanonicallocales/polyfill.js";
import "@formatjs/intl-locale/polyfill.js";
// required for Safari <= 12.1
import "@formatjs/intl-pluralrules/polyfill.js";
import "@formatjs/intl-pluralrules/locale-data/en.js"; // locale-data for en

const targetDom = document.getElementById("zotero-bib");

if (targetDom) {
  const config = JSON.parse(
    document.getElementById("zotero-bib-config").textContent,
  );
  ZoteroBibComponent.init(targetDom, config);
} else {
  new SmoothScroll('main.page a[href*="#"]', { offset: 16 });
  const siteBar = document.getElementById("site-bar");
  if (siteBar) {
    createRoot(siteBar).render(
      createElement(SiteBar, { current: "https://cite.mickschroeder.com" }),
    );
  }
  const siteFooter = document.getElementById("site-footer");
  if (siteFooter) {
    createRoot(siteFooter).render(createElement(StatusBar));
  }
}
