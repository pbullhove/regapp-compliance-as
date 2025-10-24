// src/lib/api.js

const API = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

async function json(req) {
  const res = await fetch(req);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// Auth endpoints
export async function login(email, password) {
  const res = await fetch(`${API}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include", // Include cookies
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.errors?.[0]?.message || "Login failed");
  }

  return res.ok;
}

export async function register(email, password) {
  const res = await fetch(`${API}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include", // Include cookies
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.errors?.[0]?.message || "Registration failed");
  }

  return res.ok;
}

export async function logout() {
  const res = await fetch(`${API}/api/auth/logout`, {
    method: "POST",
    credentials: "include",
  });
  return res.ok;
}

export async function checkAuth() {
  try {
    const res = await fetch(`${API}/api/auth/check`, {
      credentials: "include",
    });
    return res.ok;
  } catch {
    return false;
  }
}

// Item endpoints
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
