// Accounts, for syncing bibliographies between devices. Sign-in is through
// Apple or Google only (no passwords to store or reset), with Better Auth
// keeping users and sessions in the D1 database bound as DB.
//
// Each provider is turned on by its secrets (see README, "Accounts and sync"):
//   Google  GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET
//   Apple   APPLE_CLIENT_ID (the Services ID), APPLE_TEAM_ID, APPLE_KEY_ID,
//           APPLE_PRIVATE_KEY (the .p8 key's contents)
// and BETTER_AUTH_SECRET signs the session cookies.
//
// AUTH_DEV_ANONYMOUS=true (only ever in .dev.vars) adds a one-click test sign-in
// for trying sync locally, where Apple's sign-in can't run.

import { waitUntil } from "cloudflare:workers";
import { betterAuth } from "better-auth";
import { getMigrations } from "better-auth/db/migration";
import { anonymous } from "better-auth/plugins";
import { importPKCS8, SignJWT } from "jose";

// Apple accepts a client secret for at most six months; make one per isolate
// that lasts a day and renew it well before that
const APPLE_SECRET_SECONDS = 24 * 60 * 60;
let appleSecret = null;

const getAppleClientSecret = async (env) => {
  const now = Math.floor(Date.now() / 1000);
  if (appleSecret && appleSecret.expiresAt - now > 60 * 60) {
    return appleSecret.value;
  }
  // Secrets pasted through a terminal can arrive with literal "\n"s
  const pem = env.APPLE_PRIVATE_KEY.replace(/\\n/g, "\n");
  const key = await importPKCS8(pem, "ES256");
  const expiresAt = now + APPLE_SECRET_SECONDS;
  const value = await new SignJWT({})
    .setProtectedHeader({ alg: "ES256", kid: env.APPLE_KEY_ID })
    .setIssuer(env.APPLE_TEAM_ID)
    .setSubject(env.APPLE_CLIENT_ID)
    .setAudience("https://appleid.apple.com")
    .setIssuedAt(now)
    .setExpirationTime(expiresAt)
    .sign(key);
  appleSecret = { value, expiresAt };
  return value;
};

export const configuredProviders = (env) => {
  const providers = [];
  if (env.APPLE_CLIENT_ID && env.APPLE_TEAM_ID && env.APPLE_KEY_ID && env.APPLE_PRIVATE_KEY) {
    providers.push("apple");
  }
  if (env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET) {
    providers.push("google");
  }
  if (env.AUTH_DEV_ANONYMOUS === "true") {
    providers.push("anonymous");
  }
  return providers;
};

const createAuth = (env) => {
  const providers = configuredProviders(env);
  const socialProviders = {};
  if (providers.includes("google")) {
    socialProviders.google = {
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
      prompt: "select_account",
    };
  }
  if (providers.includes("apple")) {
    socialProviders.apple = async () => ({
      clientId: env.APPLE_CLIENT_ID,
      clientSecret: await getAppleClientSecret(env),
      // Apple sends the email only the first time someone signs in
      mapProfileToUser: (profile) => ({
        email: profile.email ?? `${profile.sub}@apple.placeholder.invalid`,
      }),
    });
  }

  return betterAuth({
    baseURL: env.BETTER_AUTH_URL,
    secret: env.BETTER_AUTH_SECRET,
    database: env.DB,
    trustedOrigins: ["https://appleid.apple.com"],
    socialProviders,
    account: {
      // The same person signing in with Apple and with Google (same verified
      // email) gets one account
      accountLinking: { enabled: true, trustedProviders: ["apple", "google"] },
    },
    session: {
      // Check the database at most every five minutes per browser
      cookieCache: { enabled: true, maxAge: 5 * 60 },
    },
    user: {
      deleteUser: {
        enabled: true,
        beforeDelete: async (user) => {
          await env.DB.prepare("DELETE FROM bibliography WHERE user_id = ?")
            .bind(user.id)
            .run();
        },
      },
    },
    // As Better Auth's Cloudflare guide recommends
    // (https://better-auth.com/docs/guides/cloudflare)
    advanced: {
      ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] },
      // Non-critical work (session cleanup and the like) after the response
      backgroundTasks: { handler: waitUntil },
    },
    telemetry: { enabled: false },
    plugins: providers.includes("anonymous") ? [anonymous()] : [],
  });
};

const BIBLIOGRAPHY_TABLE = `CREATE TABLE IF NOT EXISTS bibliography (
  user_id TEXT NOT NULL,
  id TEXT NOT NULL,
  title TEXT NOT NULL DEFAULT '',
  citation_style TEXT,
  items TEXT NOT NULL DEFAULT '[]',
  version INTEGER NOT NULL,
  deleted INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, id)
)`;
const BIBLIOGRAPHY_INDEX =
  "CREATE INDEX IF NOT EXISTS bibliography_updated ON bibliography (user_id, updated_at)";

// One auth instance per isolate; the tables are created or brought up to date
// the first time an isolate needs them
let instance = null;

export const getAuth = async (env) => {
  if (!instance) {
    const auth = createAuth(env);
    const ready = (async () => {
      const { runMigrations } = await getMigrations(auth.options);
      await runMigrations();
      await env.DB.batch([
        env.DB.prepare(BIBLIOGRAPHY_TABLE),
        env.DB.prepare(BIBLIOGRAPHY_INDEX),
      ]);
    })();
    instance = { auth, ready };
    ready.catch(() => {
      // Try again on the next request
      instance = null;
    });
  }
  await instance.ready;
  return instance.auth;
};
