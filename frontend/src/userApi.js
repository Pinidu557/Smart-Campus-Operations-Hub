const API_URL = "http://localhost:8095/api";

export async function api(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    credentials: 'include',
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({ message: "Request failed" }));
    throw new Error(body.message || "Request failed");
  }
  if (res.status === 204) return null;
  return res.json();
}

export async function getCurrentUser() {
  return api('/users/me');
}

export async function getAllUsers() {
  return api('/users');
}

export async function updateUserRole(userId, role) {
  return api(`/users/${userId}/role`, {
    method: 'PATCH',
    body: JSON.stringify({ role })
  });
}
