"use strict";

const config = require("config");
const fs = require("fs-extra");
const Handlebars = require("handlebars");
const { addAnchors, renderFaqMarkdown } = require("./faq-html.cjs");
const path = require("path");

Handlebars.registerHelper("json", (context) => JSON.stringify(context));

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
  await fs.writeFile(dstFile, output);
  console.log("faq page generated");
};
const buildPage = async (pageName) => {
  const indexConfig = config.get("indexConfig");
  const srcFile = path.join(__dirname, "..", "src", "html", `${pageName}.hbs`);
  const dstFile = path.join(__dirname, "..", "build", `${pageName}.html`);
  const page = await fs.readFile(srcFile);
  const template = Handlebars.compile(page.toString());
  const output = await template({ indexConfig });

  await fs.writeFile(dstFile, output);
  console.log(
    `${pageName} page generated based on ${config.util.getConfigSources().length} config sources`,
  );
};

(async () => {
  const dstDir = path.join(__dirname, "..", "build");
  await fs.ensureDir(dstDir);
  await Promise.all([buildPage("index"), buildFaqPage()]);
})();
