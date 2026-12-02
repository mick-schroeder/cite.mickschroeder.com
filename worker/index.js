// The site's Worker: static assets (build/) are served before this runs, so it
// only sees requests no file matches. Accounts and sync live under /api (see
// sync.js and auth.js); everything else falls through to the assets.

import { account, handleAuth, sync } from "./sync";

const error = (status, message) =>
  new Response(JSON.stringify({ error: message }), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);

    if (pathname.startsWith("/api/auth/")) {
      return handleAuth(request, env);
    }
    if (pathname === "/api/account") {
      return request.method === "GET"
        ? account(request, env)
        : error(405, "Use GET");
    }
    if (pathname === "/api/sync" || pathname.startsWith("/api/sync/")) {
      return sync(request, env);
    }

    return env.ASSETS.fetch(request);
  },
};
