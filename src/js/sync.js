// Keeps this browser's bibliographies in step with the signed-in account.
//
// Bibliographies stay in localStorage, which is still what the app reads and
// writes; signed out, nothing here runs. Signed in, each bibliography is
// copied to the account whole, and copies from other devices are pulled in:
//
// - A bibliography is "changed here" when its content no longer matches what
//   it was when this browser last matched the account (syncedHash).
// - If a bibliography changed both here and on another device, the newest
//   save wins: the copy here is saved over the account's. (Saving still
//   names the account version it was based on, syncedVersion, so a save
//   never overwrites a version this browser hasn't heard of by accident.)
// - Deleting here deletes from the account; a deletion from another device
//   removes the copy here unless it was changed here meanwhile.
//
// Sync runs on load, when the tab comes back into view or online, a few
// seconds after a change, and every half a minute while the tab is visible.

import {
  addSyncedBibliography,
  getActiveBibliographyId,
  notifyRegistryChanged,
  readContent,
  readEntries,
  readTombstones,
  removeBibliography,
  setActiveBibliography,
  setLocalChangeListener,
  updateEntries,
  writeContent,
  writeTombstones,
} from "./bibliographies";

const META_KEY = "schroeder-cite-sync";
const CHANGE_DELAY_MS = 3000;
const INTERVAL_MS = 30 * 1000;
const RETRY_DELAYS_MS = [5000, 15000, 60000, 300000];

const storage = typeof window !== "undefined" ? window.localStorage : null;

// --- State the UI shows ---------------------------------------------------

let state = {
  // "loading" until the account is known
  status: "loading",
  enabled: false,
  providers: [],
  user: null,
  lastSyncedAt: null,
  error: null,
  // Bibliographies the account turned down (too large, too many), as
  // { title, message }; they are tried again once they change
  rejected: [],
};
const listeners = new Set();

const setState = (patch) => {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
};

export const subscribeSync = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const getSyncState = () => state;

// --- Helpers --------------------------------------------------------------

// cyrb53: a fast 53-bit string hash, plenty to tell whether content changed
const hash = (str) => {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
  h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
  h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
};

const contentHash = ({ title, citationStyle, items }) =>
  hash(JSON.stringify([title ?? "", citationStyle ?? null, items ?? []]));

const newSyncId = () =>
  crypto.randomUUID().replace(/-/g, "").slice(0, 16);

const readMeta = () => {
  try {
    return JSON.parse(storage?.getItem(META_KEY)) ?? {};
  } catch {
    return {};
  }
};

const writeMeta = (meta) => storage?.setItem(META_KEY, JSON.stringify(meta));

const clearSyncState = () => {
  updateEntries((entry) => {
    // eslint-disable-next-line no-unused-vars
    const { syncId, syncedVersion, syncedHash, ...rest } = entry;
    return rest;
  });
  writeTombstones([]);
  storage?.removeItem(META_KEY);
};

class HttpError extends Error {
  constructor(status, body) {
    super(body?.error || body?.message || `Request failed (${status})`);
    this.status = status;
    this.body = body;
  }
}

const request = async (path, { method = "GET", body } = {}) => {
  const response = await fetch(path, {
    method,
    credentials: "same-origin",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new HttpError(response.status, data);
  }
  return data;
};

// A new bibliography's given name ("Untitled bibliography 2") isn't content
const DEFAULT_TITLE = /^Untitled bibliography( \d+)?$/;

const isEmpty = (content) =>
  content.items.length === 0 &&
  (!content.title || DEFAULT_TITLE.test(content.title));

// Network failures (as opposed to the server answering with an error)
const isNetworkError = (e) => !(e instanceof HttpError);

// --- Merging --------------------------------------------------------------

// The account has a newer version of a bibliography. If it wasn't changed
// here, take the account's copy. If it was, the change here is newer and
// wins: note the account's version, so the next save replaces it.
const adoptRemote = (entry, remote) => {
  const local = readContent(entry.id);
  const isChangedHere =
    contentHash(local) !== entry.syncedHash &&
    contentHash(local) !== contentHash(remote);

  if (isChangedHere) {
    updateEntries((e) =>
      e.id === entry.id ? { ...e, syncedVersion: remote.version } : null,
    );
    return;
  }
  if (remote.deleted) {
    removeBibliography(entry.id);
    return;
  }
  writeContent(entry.id, remote);
  const stored = readContent(entry.id);
  updateEntries((e) =>
    e.id === entry.id
      ? { ...e, syncedVersion: remote.version, syncedHash: contentHash(stored) }
      : null,
  );
};

const pull = async () => {
  const meta = readMeta();
  const { bibliographies, next } = await request(
    `/api/sync?since=${meta.next ?? 0}`,
  );
  const tombstoned = new Set(readTombstones().map((t) => t.syncId));
  let added = 0;

  for (const remote of bibliographies) {
    const entry = readEntries().find((e) => e.syncId === remote.id);
    if (entry) {
      if (remote.version > (entry.syncedVersion ?? 0)) {
        adoptRemote(entry, remote);
      }
    } else if (!remote.deleted && !tombstoned.has(remote.id)) {
      const id = addSyncedBibliography(remote, {
        syncId: remote.id,
        syncedVersion: remote.version,
      });
      const stored = readContent(id);
      updateEntries((e) =>
        e.id === id ? { ...e, syncedHash: contentHash(stored) } : null,
      );
      added++;
    }
  }

  if (added > 0 && meta.next === undefined) {
    // A new browser starts with one empty bibliography; once the account's
    // have arrived on the first sync, it is just clutter
    const entries = readEntries();
    const placeholder = entries.find(
      (e) => !e.syncId && isEmpty(readContent(e.id)),
    );
    if (placeholder && entries.length > 1) {
      if (placeholder.id === getActiveBibliographyId()) {
        const other = entries.find((e) => e.id !== placeholder.id);
        setActiveBibliography(other.id);
      }
      removeBibliography(placeholder.id);
    }
  }
  writeMeta({ ...readMeta(), next });
};

const push = async () => {
  let needsAnotherRound = false;
  const rejected = [];

  for (const tombstone of readTombstones()) {
    try {
      await request(`/api/sync/bibliographies/${tombstone.syncId}`, {
        method: "PUT",
        body: { deleted: true, baseVersion: tombstone.version },
      });
    } catch (e) {
      // 409: it changed elsewhere since; that version stays, and the next
      // pull brings it back here
      if (!(e instanceof HttpError) || e.status !== 409) {
        throw e;
      }
      needsAnotherRound = true;
    }
    writeTombstones(
      readTombstones().filter((t) => t.syncId !== tombstone.syncId),
    );
  }

  for (const entry of readEntries()) {
    const content = readContent(entry.id);
    const currentHash = contentHash(content);
    if (!entry.syncId && isEmpty(content)) {
      // Nothing worth keeping yet
      continue;
    }
    if (entry.syncId && entry.syncedVersion && currentHash === entry.syncedHash) {
      continue;
    }
    if (currentHash === entry.rejectedHash) {
      // Turned down before, and unchanged since
      rejected.push({ title: content.title, message: entry.rejectedMessage });
      continue;
    }
    const syncId = entry.syncId ?? newSyncId();
    const baseVersion = entry.syncedVersion ?? 0;
    if (!entry.syncId) {
      updateEntries((e) =>
        e.id === entry.id ? { ...e, syncId, syncedVersion: 0 } : null,
      );
    }
    try {
      const { version } = await request(`/api/sync/bibliographies/${syncId}`, {
        method: "PUT",
        body: { ...content, deleted: false, baseVersion },
      });
      updateEntries((e) => {
        if (e.id !== entry.id) {
          return null;
        }
        // eslint-disable-next-line no-unused-vars
        const { rejectedHash, rejectedMessage, ...rest } = e;
        return { ...rest, syncedVersion: version, syncedHash: currentHash };
      });
    } catch (e) {
      if (e instanceof HttpError && e.status === 409 && e.body?.conflict) {
        const latest = readEntries().find((x) => x.id === entry.id);
        adoptRemote(latest, e.body.conflict);
        needsAnotherRound = true;
      } else if (
        e instanceof HttpError &&
        e.status >= 400 &&
        e.status < 500 &&
        e.status !== 401 &&
        // Cloudflare's rate limit: nothing wrong with this one, so try later
        e.status !== 429
      ) {
        // This one can't be saved as it is (too large, or over the limit);
        // the others still can
        updateEntries((x) =>
          x.id === entry.id
            ? { ...x, rejectedHash: currentHash, rejectedMessage: e.message }
            : null,
        );
        rejected.push({ title: content.title, message: e.message });
      } else {
        throw e;
      }
    }
  }
  return { needsAnotherRound, rejected };
};

// --- Scheduling -----------------------------------------------------------

let running = null;
let again = false;
let changeTimer = null;
let retryTimer = null;
let retries = 0;
let interval = null;

const runSync = async () => {
  let rounds = 0;
  let rejected = [];
  do {
    again = false;
    await pull();
    const result = await push();
    rejected = result.rejected;
    if (result.needsAnotherRound && rounds < 2) {
      again = true;
    }
    rounds++;
  } while (again);
  return rejected;
};

// One tab syncs at a time, so two tabs never upload the same new
// bibliography twice or update the registry over each other
const withSyncLock = (fn) =>
  typeof navigator !== "undefined" && navigator.locks?.request
    ? navigator.locks.request("schroeder-cite-sync", fn)
    : fn();

export const syncNow = async () => {
  if (!state.user) {
    return;
  }
  if (running) {
    again = true;
    return running;
  }
  clearTimeout(retryTimer);
  setState({ status: "syncing" });
  let isSessionLost = false;
  running = (async () => {
    try {
      const rejected = await withSyncLock(runSync);
      retries = 0;
      setState({
        status: "idle",
        lastSyncedAt: Date.now(),
        error: null,
        rejected,
      });
    } catch (e) {
      if (e instanceof HttpError && e.status === 401) {
        isSessionLost = true;
      } else {
        setState({
          status:
            isNetworkError(e) || navigator.onLine === false ? "offline" : "error",
          error: e.message,
        });
        scheduleRetry();
      }
    } finally {
      notifyRegistryChanged();
      running = null;
    }
    if (isSessionLost) {
      // Signed out elsewhere, or the session ran out. Checked only once this
      // run is over, since a check that finds the user still signed in syncs
      // again.
      await refreshAccount({ afterSessionLost: true });
    }
  })();
  return running;
};

const scheduleRetry = () => {
  clearTimeout(retryTimer);
  const delay = RETRY_DELAYS_MS[Math.min(retries, RETRY_DELAYS_MS.length - 1)];
  retries++;
  retryTimer = setTimeout(syncNow, delay);
};

const scheduleSync = () => {
  if (!state.user) {
    return;
  }
  clearTimeout(changeTimer);
  changeTimer = setTimeout(syncNow, CHANGE_DELAY_MS);
};

const handleVisible = () => {
  if (document.visibilityState === "visible") {
    syncNow();
  }
};

const start = () => {
  if (interval) {
    return;
  }
  setLocalChangeListener(scheduleSync);
  document.addEventListener("visibilitychange", handleVisible);
  window.addEventListener("online", syncNow);
  interval = setInterval(() => {
    if (document.visibilityState === "visible") {
      syncNow();
    }
  }, INTERVAL_MS);
};

const stop = () => {
  setLocalChangeListener(null);
  document.removeEventListener("visibilitychange", handleVisible);
  window.removeEventListener("online", syncNow);
  clearInterval(interval);
  clearTimeout(changeTimer);
  clearTimeout(retryTimer);
  interval = null;
};

// Synced copies that match the account are removed from this browser on sign
// out; anything changed here since stays, as a local-only bibliography
const forgetAccountData = () => {
  for (const entry of readEntries()) {
    if (
      entry.syncId &&
      entry.syncedVersion &&
      contentHash(readContent(entry.id)) === entry.syncedHash
    ) {
      removeBibliography(entry.id);
    }
  }
  clearSyncState();
  notifyRegistryChanged();
};

// --- Account --------------------------------------------------------------

async function refreshAccount({ afterSessionLost = false } = {}) {
  let account;
  try {
    account = await request("/api/account");
  } catch (e) {
    const known = readMeta().user;
    if (isNetworkError(e) && known) {
      // Offline (or the server is unreachable) for someone who was signed in:
      // stay signed in, keep working locally, and sync once back
      setState({ status: "offline", enabled: true, user: known });
      start();
      scheduleRetry();
      return;
    }
    // The server has no accounts, or can't be reached by someone who wasn't
    // signed in; everything works locally as before. Check again once online.
    setState({ status: "signed-out", enabled: false, user: null });
    if (isNetworkError(e)) {
      window.addEventListener("online", () => refreshAccount(), { once: true });
    }
    return;
  }
  const { user, providers, enabled } = account;
  if (!user) {
    const meta = readMeta();
    if (meta.userId) {
      // The session ended without this browser signing out
      forgetAccountData();
    }
    stop();
    setState({ status: "signed-out", enabled, providers, user: null });
    return;
  }
  const meta = readMeta();
  if (meta.userId && meta.userId !== user.id) {
    // Someone else signed in here: what was synced belonged to the other account
    forgetAccountData();
  }
  writeMeta({ ...readMeta(), userId: user.id, user });
  setState({ status: "idle", enabled, providers, user });
  start();
  if (afterSessionLost) {
    // Sync was refused although the account says signed in; try again later
    // rather than straight away
    setState({ status: "error", error: "Sign-in check failed" });
    scheduleRetry();
    return;
  }
  await syncNow();
}

export const initSync = () => {
  const params = new URLSearchParams(window.location.search);
  if (params.has("error")) {
    // Back from a sign-in that didn't work out
    setState({ error: params.get("error") });
    params.delete("error");
    const query = params.toString();
    history.replaceState(
      null,
      "",
      `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`,
    );
  }
  return refreshAccount();
};

export const signIn = async (provider) => {
  if (provider === "anonymous") {
    await request("/api/auth/sign-in/anonymous", { method: "POST", body: {} });
    return refreshAccount();
  }
  const here = `${window.location.pathname}${window.location.search}`;
  const { url } = await request("/api/auth/sign-in/social", {
    method: "POST",
    body: { provider, callbackURL: here, errorCallbackURL: "/" },
  });
  window.location.assign(url);
};

export const signOut = async () => {
  // Send what changed here first, so signing out doesn't lose it
  await syncNow().catch(() => {});
  await request("/api/auth/sign-out", { method: "POST", body: {} });
  forgetAccountData();
  stop();
  setState({ status: "signed-out", user: null, lastSyncedAt: null });
};

// Deletes the account and everything synced to it. The bibliographies stay in
// this browser, as local ones.
export const deleteAccount = async () => {
  try {
    await request("/api/auth/delete-user", { method: "POST", body: {} });
  } catch (e) {
    if (e instanceof HttpError && /fresh|expired|recent/i.test(e.message)) {
      const error = new Error("reauthenticate");
      error.code = "REAUTHENTICATE";
      throw error;
    }
    throw e;
  }
  stop();
  clearSyncState();
  notifyRegistryChanged();
  setState({ status: "signed-out", user: null, lastSyncedAt: null });
};

export const dismissSyncError = () => setState({ error: null });
