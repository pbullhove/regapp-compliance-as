// src/lib/api.js

const API = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

async function json(req) {
  const res = await fetch(req);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function createItem(payload) {
  return json(new Request(`${API}/api/items`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  }));
}

export async function listItems() {
  return json(new Request(`${API}/api/items`, { method: "GET" }));
}

export async function deleteItem(id) {
  return fetch(`${API}/api/items/${id}`, { method: "DELETE" });
}
