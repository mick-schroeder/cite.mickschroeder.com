"use strict";

const config = require("config");
const fs = require("fs-extra");
const Handlebars = require("handlebars");
const { addAnchors, renderMarkdown } = require("./markdown-html.cjs");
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

const htmlDir = path.join(__dirname, "..", "src", "html");
const buildDir = path.join(__dirname, "..", "build");

// The pages in the menu, in order. Their text is in src/html/<name>.md.
const pages = [
  {
    name: "about",
    title: "About",
    intro:
      "Free, open-source citations from PubMed, journals, websites and books.",
    description:
      "How Mick Schroeder's free, open-source citation generator works: Zotero translators and more than 10,000 citation styles.",
  },
  {
    name: "help",
    title: "Help",
    intro: "Find an answer below, or email us.",
    description:
      "Help with Mick Schroeder's free citation generator: adding and exporting citations, where your bibliography is stored, fixing problems and contact.",
    // Same as OWNER.support in src/js/components/site/network.ts
    email: "support@mickschroeder.com",
  },
];

// The page header, with the current page marked in the menu
const renderHeader = async (current) => {
  const template = Handlebars.compile(
    await fs.readFile(path.join(htmlDir, "header.hbs"), "utf8"),
  );
  const links = pages.map(({ name, title }) => ({
    name,
    title,
    current: name === current ? "page" : "false",
  }));
  return template({ links });
};

const buildMarkdownPage = async (page) => {
  const markdown = await fs.readFile(
    path.join(htmlDir, `${page.name}.md`),
    "utf8",
  );
  const template = Handlebars.compile(
    await fs.readFile(path.join(htmlDir, "page.hbs"), "utf8"),
  );
  const output = addAnchors(
    template({
      ...page,
      header: await renderHeader(page.name),
      content: renderMarkdown(markdown),
    }),
  );
  await fs.writeFile(
    path.join(buildDir, `${page.name}.html`),
    doctype + output,
  );
  console.log(`${page.name} page generated`);
};

const buildPage = async (pageName) => {
  const indexConfig = config.get("indexConfig");
  const srcFile = path.join(htmlDir, `${pageName}.hbs`);
  const dstFile = path.join(buildDir, `${pageName}.html`);
  const page = await fs.readFile(srcFile);
  const template = Handlebars.compile(page.toString());
  const output = await template({
    indexConfig,
    jsonLd,
    header: await renderHeader(),
  });

  await fs.writeFile(dstFile, doctype + output);
  console.log(
    `${pageName} page generated based on ${config.util.getConfigSources().length} config sources`,
  );
};

(async () => {
  await fs.ensureDir(buildDir);
  await Promise.all([
    buildPage("index"),
    buildPage("404"),
    ...pages.map(buildMarkdownPage),
  ]);
})();
