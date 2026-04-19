const API_URL = "http://localhost:8095/api";

export async function api(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    credentials: 'include', // Include cookies for OAuth 2.0 session authentication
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

export async function getNotifications() {
  return api('/notifications');
}

export async function markNotificationAsRead(id) {
  return api(`/notifications/${id}/read`, { method: 'PATCH' });
}

export function getGoogleLoginUrl() {
  return "http://localhost:8095/oauth2/authorization/google";
}
