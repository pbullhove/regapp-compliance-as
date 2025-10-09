// ---- Items ----
const ITEMS_KEY = "entryflow_items_v2";
export function loadItems() {
  try {
    const raw = localStorage.getItem(ITEMS_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr)
      ? arr.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      : [];
  } catch { return []; }
}
export function saveItems(items) {
  localStorage.setItem(ITEMS_KEY, JSON.stringify(items));
}
export function createLocalItem({ title, code, owner }) {
  const item = {
    id: (crypto?.randomUUID?.() || `loc-${Date.now()}`),
    title: title?.trim() || "",
    code: code?.trim() || "",
    owner: owner?.trim() || "",
    created_at: new Date().toISOString(),
  };
  const next = [item, ...loadItems()];
  saveItems(next);
  return item;
}
export function deleteLocalItem(id) {
  const next = loadItems().filter(i => i.id !== id);
  saveItems(next);
  return next;
}
export function clearAll() { localStorage.removeItem(ITEMS_KEY); }

// ---- Owners ----
const OWNERS_KEY = "entryflow_owners_v1";
const DEFAULT_OWNERS = ["Lager", "IT", "Support", "Salg"];
export function loadOwners() {
  try {
    const raw = localStorage.getItem(OWNERS_KEY);
    const arr = raw ? JSON.parse(raw) : DEFAULT_OWNERS;
    return Array.isArray(arr) ? arr : DEFAULT_OWNERS;
  } catch { return DEFAULT_OWNERS; }
}
export function saveOwners(list) {
  const uniq = Array.from(new Set(list.map(s => s.trim()).filter(Boolean)));
  localStorage.setItem(OWNERS_KEY, JSON.stringify(uniq));
  return uniq;
}
export function addOwner(name) {
  const next = saveOwners([name, ...loadOwners()]);
  return next;
}


export function updateLocalItem(id, patch) {
  const items = loadItems().map(i => i.id === id ? { ...i, ...patch } : i);
  saveItems(items);
  return items;
}
