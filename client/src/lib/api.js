const API_ORIGIN = import.meta.env.VITE_API_ORIGIN || "http://localhost:5000";

export function setAuthToken(token) {
  if (token) localStorage.setItem("pinboard_token", token);
  else localStorage.removeItem("pinboard_token");
}

export function publicAssetUrl(path) {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  return `${API_ORIGIN}${path}`;
}

function getToken() {
  return localStorage.getItem("pinboard_token") || "";
}

export async function apiGet(path, params) {
  const url = new URL(`${API_ORIGIN}/api${path}`);
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v === undefined || v === null || v === "") continue;
      url.searchParams.set(k, String(v));
    }
  }
  const res = await fetch(url, {
    headers: getToken() ? { Authorization: `Bearer ${getToken()}` } : {},
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

export async function apiPost(path, body, extra) {
  const headers = getToken() ? { Authorization: `Bearer ${getToken()}` } : {};
  const isForm = body instanceof FormData;
  if (!isForm) headers["Content-Type"] = "application/json";
  const res = await fetch(`${API_ORIGIN}/api${path}`, {
    method: "POST",
    headers,
    body: isForm ? body : JSON.stringify(body || {}),
    ...extra,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

export async function apiPatch(path, body) {
  const headers = getToken() ? { Authorization: `Bearer ${getToken()}` } : {};
  headers["Content-Type"] = "application/json";
  const res = await fetch(`${API_ORIGIN}/api${path}`, {
    method: "PATCH",
    headers,
    body: JSON.stringify(body || {}),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

export async function apiPatchForm(path, formData) {
  const headers = getToken() ? { Authorization: `Bearer ${getToken()}` } : {};
  const res = await fetch(`${API_ORIGIN}/api${path}`, {
    method: "PATCH",
    headers,
    body: formData,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

export async function apiDelete(path) {
  const headers = getToken() ? { Authorization: `Bearer ${getToken()}` } : {};
  const res = await fetch(`${API_ORIGIN}/api${path}`, { method: "DELETE", headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}
