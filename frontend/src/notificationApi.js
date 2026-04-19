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

export async function getNotifications() {
  return api('/notifications');
}

export async function getUnreadCount() {
  return api('/notifications/unread-count');
}

export async function markNotificationAsRead(id) {
  return api(`/notifications/${id}/read`, {
    method: 'PATCH'
  });
}

export async function markAllNotificationsAsRead() {
  return api('/notifications/read-all', {
    method: 'PATCH'
  });
}
