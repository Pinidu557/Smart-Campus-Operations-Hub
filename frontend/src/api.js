const API_URL = "http://localhost:8095/api";

export async function api(path, options = {}, email) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(email ? { "X-User-Email": email } : {}),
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

export async function getNotifications(email) {
  return api('/notifications', {}, email);
}

export async function markNotificationAsRead(id, email) {
  return api(`/notifications/${id}/read`, { method: 'PATCH' }, email);
}
