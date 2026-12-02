"use strict";

// Renders src/html/faq.md to HTML, for both the standalone /faq page
// (scripts/build-html.cjs) and the FAQ in the app's guide pane, which imports
// faq.md through a Rollup plugin (rollup.config.js).

const cheerio = require("cheerio");
const { marked } = require("marked");

// Gives every h2/h3 an id from its text, plus a "#" link to it. A whole page
// keeps its <html>; a fragment stays a fragment.
const addAnchors = (html, { isDocument = true } = {}) => {
  const $ = cheerio.load(html, null, isDocument);
  $("h2, h3").each((_, element) => {
    const id =
      element.attribs.id ??
      $(element)
        .text()
        .replace(/[^\w\s]/g, "")
        .trim()
        .replace(/\s/g, "-")
        .toLocaleLowerCase();
    element.attribs.id = id;
    $("<a>")
      .attr("href", "#" + id)
      .addClass("anchor-link")
      .text("#")
      .appendTo(element);
  });
  return $.html();
};

const renderFaqMarkdown = (markdown) =>
  marked(markdown, { smartypants: true })
    // Remove "-" at end of id attributes, which marked substitutes for question marks
    .replace(/(id="[^"]+)-"/g, '$1"');

module.exports = { addAnchors, renderFaqMarkdown };
