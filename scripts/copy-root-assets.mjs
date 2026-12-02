import fs from "fs-extra";
import path from "path";

const projectRoot = path.join(
  path.dirname(new URL(import.meta.url).pathname),
  "..",
);
const srcStaticDir = path.join(projectRoot, "src", "static");
const buildDir = path.join(projectRoot, "build");

// Add any additional root-level assets here in the future
const rootAssets = ["ads.txt"];

async function copyRootAssets() {
  await fs.ensureDir(buildDir);
  const results = await Promise.all(
    rootAssets.map(async (fname) => {
      const src = path.join(srcStaticDir, fname);
      const dst = path.join(buildDir, fname);
      const exists = await fs.pathExists(src);
      if (!exists) {
        console.warn(`[copy-root-assets] Skipping missing file: ${fname}`);
        return { fname, copied: false };
      }
      await fs.copy(src, dst);
      return { fname, copied: true };
    }),
  );
  // Cloudflare config, kept outside src/static so it isn't also served:
  // response headers, and redirects for the old terms and privacy URLs
  // (now on www.mickschroeder.com). Required, so a missing one fails the build.
  for (const fname of ["_headers", "_redirects"]) {
    await fs.copy(
      path.join(projectRoot, "src", fname),
      path.join(buildDir, fname),
    );
    results.push({ fname, copied: true });
  }
  const copied = results.filter((r) => r.copied).map((r) => r.fname);
  if (copied.length) {
    console.log(`[copy-root-assets] Copied to build/: ${copied.join(", ")}`);
  }
}

copyRootAssets().catch((err) => {
  console.error("[copy-root-assets] Error:", err);
  // Optional files are skipped above; this only fires when _headers or
  // _redirects is missing, which would deploy the site without them.
  process.exit(1);
});
