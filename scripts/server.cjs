const fs = require("fs");
const path = require("path");
const http = require("http");
const serveStatic = require("serve-static");
const httpProxy = require("http-proxy");
const translateURL = process.env.TRANSLATE_URL ?? "http://localhost:1969";
const port = process.env.PORT ?? 8000;

const serve = serveStatic(path.join(__dirname, "..", "build"), {
  index: false,
});
const proxy = httpProxy.createProxyServer();

const handler = (req, resp) => {
  const fallback = () => {
    fs.readFile(
      path.join(__dirname, "..", "build", "index.html"),
      (err, buf) => {
        resp.setHeader("Content-Type", "text/html");
        resp.end(buf);
      },
    );
  };

  if (
    req.method === "POST" &&
    (req.url.startsWith("/web") ||
      req.url.startsWith("/search") ||
      req.url.startsWith("/export") ||
      req.url.startsWith("/import"))
  ) {
    proxy.web(req, resp, {
      changeOrigin: true,
      target: `${translateURL}`,
      secure: false,
    });
    proxy.on("error", (err) => {
      resp.statusCode = 502;
      resp.statusMessage = `Translation Server not available at ${translateURL}: ${err}`;
      resp.end();
    });
  } else if (/^\/(terms|privacy)(\/|\.html)?$/.test(req.url)) {
    // Like src/_redirects in production: the shared pages on www
    const page = req.url.startsWith("/terms") ? "terms" : "privacy-policy";
    resp.writeHead(301, { Location: `https://www.mickschroeder.com/${page}/` });
    resp.end();
  } else if (/^\/faq(\/|\.html)?$/.test(req.url)) {
    resp.writeHead(301, { Location: "/help" });
    resp.end();
  } else if (/^\/(about|help)$/.test(req.url)) {
    const file = path.join(__dirname, "..", "build", `${req.url}.html`);
    fs.readFile(file, (err, buf) => {
      resp.setHeader("Content-Type", "text/html");
      resp.end(buf);
    });
  } else {
    serve(req, resp, fallback);
  }
};

http.createServer(handler).listen(port, () => {
  console.log(`>>> Listening on https://0.0.0.0:${port}/`);
  console.log(`    Translation server proxied to ${translateURL}\n`);
});
