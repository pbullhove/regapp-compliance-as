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

export async function getCurrentUser() {
  const res = await fetch(`${API}/api/auth/me`, {
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error("Not authenticated");
  }

  return res.json();
}

// Asset endpoints
export async function getAssets() {
  const res = await fetch(`${API}/api/assets`, {
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error("Failed to fetch assets");
  }

  return res.json();
}

export async function getAsset(id) {
  const res = await fetch(`${API}/api/assets/${id}`, {
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error("Failed to fetch asset");
  }

  return res.json();
}

export async function createAsset(asset) {
  const res = await fetch(`${API}/api/assets`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(asset),
  });

  if (!res.ok) {
    throw new Error("Failed to create asset");
  }

  return res.json();
}

export async function deleteAsset(id) {
  const res = await fetch(`${API}/api/assets/${id}`, {
    method: "DELETE",
    credentials: "include",
  });

  return res.ok;
}
