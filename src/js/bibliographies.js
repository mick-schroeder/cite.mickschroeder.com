// Several local bibliographies ("projects"), each stored under its own key prefix.
//
// The first bibliography keeps the original "schroeder-cite-*" keys, so data saved
// before this existed needs no migration. Others use "schroeder-cite-bib-<id>-*".
// Settings shared by all bibliographies (extra citation styles, visited flags)
// keep their global keys.
//
// The open bibliography is held per tab, so two tabs can work on two different
// bibliographies at once; localStorage only remembers the last one opened, for
// the next visit.

const BASE_PREFIX = "schroeder-cite";
const REGISTRY_KEY = `${BASE_PREFIX}-bibliographies`;
const LAST_ACTIVE_KEY = `${BASE_PREFIX}-last-bibliography`;
// Synced bibliographies deleted here, still to be deleted from the account
const TOMBSTONES_KEY = `${BASE_PREFIX}-sync-deleted`;
const DEFAULT_ID = "default";
// The per-bibliography keys, after the prefix
const BIBLIOGRAPHY_KEYS = ["items", "title", "citation-style", "items-metadata"];

const storage = typeof window !== "undefined" ? window.localStorage : null;
const listeners = new Set();
let version = 0;
let pendingTitleEditId = null;
// Bumped when the open bibliography is replaced underneath it (by sync), so
// the app reloads it
let reloadToken = 0;
let localChangeListener = null;

const readJSON = (key, fallback) => {
  try {
    const value = JSON.parse(storage?.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
};

const readRegistry = () => {
  const registry = readJSON(REGISTRY_KEY, null);
  if (Array.isArray(registry) && registry.length > 0) {
    return registry.filter((entry) => typeof entry?.id === "string");
  }
  return [{ id: DEFAULT_ID, createdAt: 0 }];
};

const writeRegistry = (registry) =>
  storage?.setItem(REGISTRY_KEY, JSON.stringify(registry));

const emit = () => {
  version++;
  listeners.forEach((listener) => listener());
};

// Something the user did changed a bibliography; sync wants to know
const changed = () => localChangeListener?.();

const pickInitialId = () => {
  const registry = readRegistry();
  const last = storage?.getItem(LAST_ACTIVE_KEY);
  return registry.some((entry) => entry.id === last) ? last : registry[0].id;
};

let activeId = pickInitialId();

const newId = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now().toString(16)}${Math.random().toString(16).slice(2)}`
  )
    .replace(/-/g, "")
    .slice(0, 12);

export const prefixFor = (id) =>
  id === DEFAULT_ID ? BASE_PREFIX : `${BASE_PREFIX}-bib-${id}`;

export const getActiveBibliographyId = () => activeId;
// Changes whenever the open bibliography should be (re)loaded
export const getActiveKey = () => `${activeId}:${reloadToken}`;
export const getActivePrefix = () => prefixFor(activeId);

// The storage key of a per-bibliography value in the open bibliography
export const bibKey = (name) => `${getActivePrefix()}-${name}`;

// Another tab changed storage. If it changed the bibliography open here (an
// edit there, or sync bringing in a change), reload it, so this tab doesn't
// later save its older copy over that change.
const RELOAD_KEYS = ["items", "title", "citation-style"];

const handleStorage = (ev) => {
  if (ev.storageArea !== storage) {
    return;
  }
  if (RELOAD_KEYS.some((name) => ev.key === bibKey(name))) {
    reloadToken++;
    emit();
  } else if (ev.key === REGISTRY_KEY || ev.key?.endsWith("-title")) {
    emit();
  }
};

export const subscribe = (listener) => {
  if (listeners.size === 0) {
    window.addEventListener("storage", handleStorage);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.removeEventListener("storage", handleStorage);
    }
  };
};

export const getVersion = () => version;

export const listBibliographies = () =>
  readRegistry().map(({ id, createdAt }) => {
    const prefix = prefixFor(id);
    return {
      id,
      createdAt,
      title: storage?.getItem(`${prefix}-title`) || "",
      count: readJSON(`${prefix}-items`, []).length,
      isActive: id === activeId,
    };
  });

export const setActiveBibliography = (id) => {
  if (id === activeId || !readRegistry().some((entry) => entry.id === id)) {
    return;
  }
  activeId = id;
  storage?.setItem(LAST_ACTIVE_KEY, id);
  emit();
};

export const createBibliography = ({
  title = "",
  citationStyle,
  items = [],
  editTitle = false,
} = {}) => {
  const id = newId();
  const prefix = prefixFor(id);
  storage?.setItem(`${prefix}-items`, JSON.stringify(items));
  storage?.setItem(`${prefix}-title`, title);
  if (citationStyle) {
    storage?.setItem(`${prefix}-citation-style`, citationStyle);
  }
  writeRegistry([...readRegistry(), { id, createdAt: Date.now() }]);
  if (editTitle) {
    pendingTitleEditId = id;
  }
  emit();
  changed();
  return id;
};

export const deleteBibliography = (id) => {
  const entry = readRegistry().find((e) => e.id === id);
  if (entry?.syncId) {
    writeTombstones([
      ...readTombstones().filter((t) => t.syncId !== entry.syncId),
      { syncId: entry.syncId, version: entry.syncedVersion ?? 0 },
    ]);
  }
  removeBibliography(id);
  changed();
};

// Removes a bibliography from this browser only
export const removeBibliography = (id) => {
  const prefix = prefixFor(id);
  BIBLIOGRAPHY_KEYS.forEach((name) => storage?.removeItem(`${prefix}-${name}`));
  let registry = readRegistry().filter((entry) => entry.id !== id);
  if (registry.length === 0) {
    // Always keep one bibliography; the default one starts empty again
    registry = [{ id: DEFAULT_ID, createdAt: Date.now() }];
  }
  writeRegistry(registry);
  if (id === activeId) {
    activeId = registry[0].id;
    storage?.setItem(LAST_ACTIVE_KEY, activeId);
  }
  emit();
};

// True once, right after a new bibliography was created to be named
export const consumePendingTitleEdit = () => {
  const isPending = pendingTitleEditId === activeId;
  pendingTitleEditId = null;
  return isPending;
};

// Renames a bibliography that is not open; the open one is renamed through
// the container, which holds its title in state
export const renameBibliography = (id, title) => {
  storage?.setItem(`${prefixFor(id)}-title`, title);
  emit();
  changed();
};

// Copies a bibliography under a new id, placed right after the original
export const duplicateBibliography = (id, copyTitle) => {
  const from = prefixFor(id);
  const newBibId = newId();
  const to = prefixFor(newBibId);
  BIBLIOGRAPHY_KEYS.forEach((name) => {
    const value = storage?.getItem(`${from}-${name}`);
    if (value !== null && value !== undefined) {
      storage?.setItem(`${to}-${name}`, value);
    }
  });
  storage?.setItem(`${to}-title`, copyTitle);
  const registry = readRegistry();
  const index = registry.findIndex((entry) => entry.id === id);
  registry.splice(index + 1, 0, { id: newBibId, createdAt: Date.now() });
  writeRegistry(registry);
  emit();
  changed();
  return newBibId;
};

// For sync (src/js/sync.js) ------------------------------------------------

// The open bibliography changed in a way only it knows about (items, title,
// citation style)
export const markChanged = () => changed();

export const setLocalChangeListener = (listener) => {
  localChangeListener = listener;
};

// Registry entries carry sync state: syncId (the bibliography's id in the
// account), syncedVersion and syncedHash (the account's version, and the
// content it had, when this browser last matched it)
export const readEntries = () => readRegistry();

export const updateEntries = (update) => {
  writeRegistry(readRegistry().map((entry) => update(entry) ?? entry));
};

export const readTombstones = () => {
  const tombstones = readJSON(TOMBSTONES_KEY, []);
  return Array.isArray(tombstones) ? tombstones : [];
};

export const writeTombstones = (tombstones) =>
  tombstones.length
    ? storage?.setItem(TOMBSTONES_KEY, JSON.stringify(tombstones))
    : storage?.removeItem(TOMBSTONES_KEY);

export const readContent = (id) => {
  const prefix = prefixFor(id);
  const items = readJSON(`${prefix}-items`, []);
  return {
    title: storage?.getItem(`${prefix}-title`) || "",
    citationStyle: storage?.getItem(`${prefix}-citation-style`) || null,
    items: Array.isArray(items) ? items : [],
  };
};

// Replaces a bibliography's content, reloading it if it is open
export const writeContent = (id, { title, citationStyle, items }) => {
  const prefix = prefixFor(id);
  storage?.setItem(`${prefix}-items`, JSON.stringify(items ?? []));
  storage?.setItem(`${prefix}-title`, title ?? "");
  if (citationStyle) {
    storage?.setItem(`${prefix}-citation-style`, citationStyle);
  }
  if (id === activeId) {
    reloadToken++;
  }
  emit();
};

// Adds a bibliography that came from the account
export const addSyncedBibliography = (content, sync) => {
  const id = newId();
  writeRegistry([...readRegistry(), { id, createdAt: Date.now(), ...sync }]);
  writeContent(id, content);
  return id;
};

// Lets the app know the registry changed without a user action
export const notifyRegistryChanged = () => emit();
