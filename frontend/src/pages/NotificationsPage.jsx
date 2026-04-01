import React, { useContext, useEffect, useState } from 'react';
import { AppContext } from '../App';
import { api } from '../api';

export default function NotificationsPage() {
  const { user } = useContext(AppContext);
  const [items, setItems] = useState([]);
  useEffect(() => { load(); }, []);
  const load = async () => setItems(await api('/notifications', {}, user.email));
  const markRead = async (id) => { await api(`/notifications/${id}/read`, { method: 'PATCH' }, user.email); load(); };

  return (
    <div>
      <h1>Notifications</h1>
      <div className="card">
        {items.length === 0 && <p>No notifications yet.</p>}
        {items.map(item => (
          <div className="list-item" key={item.id}>
            <strong>{item.read ? 'Read' : 'Unread'}</strong>
            <p>{item.message}</p>
            <p className="muted">{item.createdAt}</p>
            {!item.read && <button onClick={() => markRead(item.id)}>Mark as read</button>}
          </div>
        ))}
      </div>
    </div>
  );
}
