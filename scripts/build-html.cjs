"use strict";

const config = require("config");
const fs = require("fs-extra");
const Handlebars = require("handlebars");
const { addAnchors, renderFaqMarkdown } = require("./faq-html.cjs");
const path = require("path");

Handlebars.registerHelper("json", (context) => JSON.stringify(context));

// Added here because Prettier strips it from .hbs files. Without it browsers use
// quirks mode.
const doctype = "<!doctype html>\n";

// Structured data for the home page. Kept here as data: formatting the template
// wraps text inside the script and breaks the JSON.
const name = "Mick Schroeder's Citation Generator";
const url = "https://cite.mickschroeder.com/";
const publisher = {
  "@type": "Organization",
  name: "Mick Schroeder, LLC",
  url: "https://www.mickschroeder.com/",
};
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name,
      url,
      description:
        "A free, open-source tool for generating citations from PubMed, journals, websites, and books.",
      publisher,
    },
    {
      "@type": "SoftwareApplication",
      name,
      url,
      operatingSystem: "Web",
      applicationCategory: "EducationalApplication",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      publisher,
    },
  ],
};

const buildFaqPage = async () => {
  const faqMarkdown = await fs.readFile(
    path.join(__dirname, "..", "src", "html", "faq.md"),
  );
  const faqTemplate = await fs.readFile(
    path.join(__dirname, "..", "src", "html", "faq.hbs"),
  );
  const dstFile = path.join(__dirname, "..", "build", "faq.html");
  const template = Handlebars.compile(faqTemplate.toString());
  const faqHTML = renderFaqMarkdown(faqMarkdown.toString());
  const output = addAnchors(await template({ faq: faqHTML }));
  await fs.writeFile(dstFile, doctype + output);
  console.log("faq page generated");
};
const buildPage = async (pageName) => {
  const indexConfig = config.get("indexConfig");
  const srcFile = path.join(__dirname, "..", "src", "html", `${pageName}.hbs`);
  const dstFile = path.join(__dirname, "..", "build", `${pageName}.html`);
  const page = await fs.readFile(srcFile);
  const template = Handlebars.compile(page.toString());
  const output = await template({ indexConfig, jsonLd });

  await fs.writeFile(dstFile, doctype + output);
  console.log(
    `${pageName} page generated based on ${config.util.getConfigSources().length} config sources`,
  );
};

(async () => {
  const dstDir = path.join(__dirname, "..", "build");
  await fs.ensureDir(dstDir);
  await Promise.all([buildPage("index"), buildPage("404"), buildFaqPage()]);
})();
