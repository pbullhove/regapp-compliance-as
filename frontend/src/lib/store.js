// ---- Items ----
const ITEMS_KEY = "entryflow_items_v2";

// Default/sample items if localStorage is empty
const SAMPLE_ITEMS = [
  {
    id: "PC-2024-001",
    name: "Dell OptiPlex 7090",
    type: "PC",
    model: "OptiPlex 7090 MT",
    serialNumber: "DXKG9X3",
    owner: "meg",
    location: "Kontor 101",
    purchaseDate: "2024-01-15",
    status: "Aktiv",
    created_at: "2024-01-15T00:00:00.000Z",
  },
  {
    id: "TAB-2024-015",
    name: "iPad Pro 12.9",
    type: "Tablet",
    model: "iPad Pro 12.9-inch (6th gen)",
    serialNumber: "DMQP8KL2WX",
    owner: "meg",
    location: "Mobil",
    purchaseDate: "2024-03-20",
    status: "Aktiv",
    created_at: "2024-03-20T00:00:00.000Z",
  },
];

export function loadItems() {
  try {
    const raw = localStorage.getItem(ITEMS_KEY);
    const arr = raw ? JSON.parse(raw) : null;

    // If empty or not an array → seed with SAMPLE_ITEMS
    if (!Array.isArray(arr) || arr.length === 0) {
      saveItems(SAMPLE_ITEMS);
      return SAMPLE_ITEMS;
    }

    // Sort newest first (by created_at or purchaseDate fallback)
    return arr.sort((a, b) => {
      const da = new Date(a.created_at || a.purchaseDate || 0);
      const db = new Date(b.created_at || b.purchaseDate || 0);
      return db - da;
    });
  } catch {
    // On parse error, reset to SAMPLE_ITEMS
    saveItems(SAMPLE_ITEMS);
    return SAMPLE_ITEMS;
  }
}

export function saveItems(items) {
  localStorage.setItem(ITEMS_KEY, JSON.stringify(items));
}

export function createLocalItem(partial = {}) {
  // Accepts new shape; trims strings & sets sane defaults
  const norm = (v) => (typeof v === "string" ? v.trim() : v);

  const item = {
    id: partial.id || (crypto?.randomUUID?.() || `loc-${Date.now()}`),
    name: norm(partial.name) || "",
    type: norm(partial.type) || "",
    model: norm(partial.model) || "",
    serialNumber: norm(partial.serialNumber) || "",
    owner: norm(partial.owner) || "",
    location: norm(partial.location) || "",
    purchaseDate: norm(partial.purchaseDate) || new Date().toISOString().slice(0, 10),
    status: norm(partial.status) || "Aktiv",
    created_at: new Date().toISOString(),
  };

  const next = [item, ...loadItems()];
  saveItems(next);
  return item;
}

export function deleteLocalItem(id) {
  const next = loadItems().filter((i) => i.id !== id);
  saveItems(next);
  return next;
}

export function updateLocalItem(id, patch) {
  const norm = (v) => (typeof v === "string" ? v.trim() : v);
  const items = loadItems().map((i) =>
    i.id === id ? { ...i, ...Object.fromEntries(Object.entries(patch).map(([k, v]) => [k, norm(v)])) } : i
  );
  saveItems(items);
  return items;
}

export function clearAll() {
  localStorage.removeItem(ITEMS_KEY);
}

// ---- Owners ----
const OWNERS_KEY = "entryflow_owners_v1";
const DEFAULT_OWNERS = ["Lager", "IT", "Support", "Salg"];

export function loadOwners() {
  try {
    const raw = localStorage.getItem(OWNERS_KEY);
    const arr = raw ? JSON.parse(raw) : DEFAULT_OWNERS;
    return Array.isArray(arr) ? arr : DEFAULT_OWNERS;
  } catch {
    return DEFAULT_OWNERS;
  }
}

export function saveOwners(list) {
  const uniq = Array.from(new Set(list.map((s) => s.trim()).filter(Boolean)));
  localStorage.setItem(OWNERS_KEY, JSON.stringify(uniq));
  return uniq;
}

export function addOwner(name) {
  const next = saveOwners([name, ...loadOwners()]);
  return next;
}
