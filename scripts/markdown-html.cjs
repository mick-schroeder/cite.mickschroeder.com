"use strict";

// Renders the Markdown pages in src/html, for scripts/build-html.cjs.

const cheerio = require("cheerio");
const { marked } = require("marked");

// Gives every h2/h3 an id from its text, plus a "#" link to it
const addAnchors = (html) => {
  const $ = cheerio.load(html);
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

const renderMarkdown = (markdown) =>
  marked(markdown, { smartypants: true })
    // Remove "-" at end of id attributes, which marked substitutes for question marks
    .replace(/(id="[^"]+)-"/g, '$1"');

module.exports = { addAnchors, renderMarkdown };
