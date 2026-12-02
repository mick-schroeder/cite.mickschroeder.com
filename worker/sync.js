// Sync for signed-in users: each bibliography is one row, replaced whole.
//
//   GET /api/account                     who is signed in, and how one can sign in
//   GET /api/sync?since=<ms>             the user's bibliographies changed since then
//   PUT /api/sync/bibliographies/<id>    save one, if it hasn't changed meanwhile
//
// Every row has a version. A save names the version it was based on and only
// succeeds if that is still the latest; otherwise it gets a 409 with the
// server's copy, and the app keeps both (see src/js/sync.js). Deleting is a
// save with `deleted: true`, so other devices hear about it.

import { configuredProviders, getAuth } from "./auth";

const MAX_BODY_BYTES = 1024 * 1024;
const MAX_ITEMS = 5000;
const MAX_TITLE = 500;
const MAX_BIBLIOGRAPHIES = 200;
const ID = /^[a-z0-9]{1,32}$/;
const STYLE_NAME = /^[a-z0-9][a-z0-9-]{0,199}$/;
// Rows saved while a read is running can carry a slightly earlier time than
// the read's; asking again from a little before covers them
const SINCE_OVERLAP_MS = 60 * 1000;

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "private, no-store",
    },
  });

const error = (status, message) => json({ error: message }, status);

const isSameOrigin = (request) => {
  const origin = request.headers.get("Origin");
  return origin === null || origin === new URL(request.url).origin;
};

const toBibliography = (row) => ({
  id: row.id,
  title: row.title,
  citationStyle: row.citation_style ?? undefined,
  items: row.deleted ? [] : JSON.parse(row.items),
  version: row.version,
  deleted: Boolean(row.deleted),
  updatedAt: row.updated_at,
});

const validate = (data) => {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return "Expected an object";
  }
  const { items = [], title = "", citationStyle, deleted, baseVersion } = data;
  if (!Number.isInteger(baseVersion) || baseVersion < 0) {
    return "Expected a baseVersion";
  }
  if (deleted !== undefined && typeof deleted !== "boolean") {
    return "Invalid deleted flag";
  }
  if (!Array.isArray(items) || items.length > MAX_ITEMS) {
    return `Expected an items array of at most ${MAX_ITEMS}`;
  }
  if (items.some((item) => !item || typeof item !== "object" || Array.isArray(item))) {
    return "Every item must be an object";
  }
  if (typeof title !== "string" || title.length > MAX_TITLE) {
    return "Invalid title";
  }
  if (
    citationStyle !== undefined &&
    citationStyle !== null &&
    (typeof citationStyle !== "string" || !STYLE_NAME.test(citationStyle))
  ) {
    return "Invalid citation style";
  }
  return null;
};

const getUser = async (request, env) => {
  const auth = await getAuth(env);
  const session = await auth.api.getSession({ headers: request.headers });
  return session?.user ?? null;
};

export const account = async (request, env) => {
  const providers = configuredProviders(env);
  if (!env.DB || !env.BETTER_AUTH_SECRET) {
    return json({ user: null, providers: [], enabled: false });
  }
  const user = await getUser(request, env);
  return json({
    enabled: providers.length > 0,
    providers,
    user: user && {
      id: user.id,
      name: user.name,
      email: user.email?.endsWith(".placeholder.invalid") ? null : user.email,
      image: user.image ?? null,
      isAnonymous: Boolean(user.isAnonymous),
    },
  });
};

const list = async (request, env, user) => {
  const since = Number(new URL(request.url).searchParams.get("since") ?? 0) || 0;
  const serverTime = Date.now();
  const { results } = await env.DB.prepare(
    "SELECT * FROM bibliography WHERE user_id = ? AND updated_at >= ? ORDER BY updated_at",
  )
    .bind(user.id, since)
    .all();
  return json({
    bibliographies: results.map(toBibliography),
    next: serverTime - SINCE_OVERLAP_MS,
  });
};

const save = async (request, env, user, id) => {
  if (!isSameOrigin(request)) {
    return error(403, "Cross-origin requests are not allowed");
  }
  const body = await request.text();
  if (new TextEncoder().encode(body).length > MAX_BODY_BYTES) {
    return error(413, "This bibliography is too large to sync");
  }
  let data;
  try {
    data = JSON.parse(body);
  } catch {
    return error(400, "Invalid JSON");
  }
  const problem = validate(data);
  if (problem) {
    return error(400, problem);
  }

  const deleted = Boolean(data.deleted);
  if (data.baseVersion === 0 && !deleted) {
    const { count } = await env.DB.prepare(
      "SELECT COUNT(*) AS count FROM bibliography WHERE user_id = ? AND deleted = 0",
    )
      .bind(user.id)
      .first();
    if (count >= MAX_BIBLIOGRAPHIES) {
      return error(409, `At most ${MAX_BIBLIOGRAPHIES} bibliographies can be synced`);
    }
  }

  // Inserts a new row (baseVersion 0), or replaces the row only if it is
  // still at baseVersion; otherwise nothing changes and no row comes back
  const saved = await env.DB.prepare(
    `INSERT INTO bibliography (user_id, id, title, citation_style, items, version, deleted, updated_at)
     VALUES (?1, ?2, ?3, ?4, ?5, 1, ?6, ?7)
     ON CONFLICT (user_id, id) DO UPDATE SET
       title = excluded.title,
       citation_style = excluded.citation_style,
       items = excluded.items,
       deleted = excluded.deleted,
       updated_at = excluded.updated_at,
       version = bibliography.version + 1
     WHERE bibliography.version = ?8
     RETURNING version, updated_at`,
  )
    .bind(
      user.id,
      id,
      data.title ?? "",
      data.citationStyle ?? null,
      deleted ? "[]" : JSON.stringify(data.items ?? []),
      deleted ? 1 : 0,
      Date.now(),
      data.baseVersion,
    )
    .first();

  if (saved) {
    return json({ version: saved.version, updatedAt: saved.updated_at });
  }
  const current = await env.DB.prepare(
    "SELECT * FROM bibliography WHERE user_id = ? AND id = ?",
  )
    .bind(user.id, id)
    .first();
  return json(
    {
      error: "Changed on another device",
      conflict: current ? toBibliography(current) : null,
    },
    409,
  );
};

const BIBLIOGRAPHY_PATH = /^\/api\/sync\/bibliographies\/([^/]+)\/?$/;

export const sync = async (request, env) => {
  const user = await getUser(request, env);
  if (!user) {
    return error(401, "Sign in to sync");
  }
  const { pathname } = new URL(request.url);
  if (pathname === "/api/sync" || pathname === "/api/sync/") {
    return request.method === "GET" ? list(request, env, user) : error(405, "Use GET");
  }
  const match = pathname.match(BIBLIOGRAPHY_PATH);
  if (match) {
    if (!ID.test(match[1])) {
      return error(400, "Invalid bibliography id");
    }
    return request.method === "PUT"
      ? save(request, env, user, match[1])
      : error(405, "Use PUT");
  }
  return error(404, "Not found");
};

export const handleAuth = async (request, env) => {
  if (!env.DB || !env.BETTER_AUTH_SECRET) {
    return error(503, "Accounts aren’t set up on this server");
  }
  const auth = await getAuth(env);
  return auth.handler(request);
};
