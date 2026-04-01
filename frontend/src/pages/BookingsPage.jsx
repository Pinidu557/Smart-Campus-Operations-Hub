import React, { useContext, useEffect, useState } from 'react';
import { AppContext } from '../App';
import { api } from '../api';

const emptyForm = { resourceId: '', startTime: '', endTime: '', purpose: '', expectedAttendees: 1 };

export default function BookingsPage() {
  const { user } = useContext(AppContext);
  const [resources, setResources] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState('');

  useEffect(() => { load(); }, []);
  const load = async () => {
    setResources(await api('/resources', {}, user.email));
    setBookings(await api('/bookings', {}, user.email));
  };

  const submit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      await api('/bookings', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          resourceId: Number(form.resourceId),
          expectedAttendees: Number(form.expectedAttendees)
        })
      }, user.email);
      setForm(emptyForm);
      setMessage('Booking created');
      load();
    } catch (err) {
      setMessage(err.message);
    }
  };

  const decide = async (id, approved) => {
    await api(`/bookings/${id}/decision`, {
      method: 'PATCH',
      body: JSON.stringify({ approved, reason: approved ? 'Approved by admin' : 'Rejected by admin' })
    }, user.email);
    load();
  };

  const cancel = async (id) => { await api(`/bookings/${id}/cancel`, { method: 'PATCH' }, user.email); load(); };

  return (
    <div>
      <h1>Bookings</h1>
      <div className="grid two">
        <form className="card" onSubmit={submit}>
          <h3>Create booking</h3>
          <select value={form.resourceId} onChange={(e) => setForm({ ...form, resourceId: e.target.value })} required>
            <option value="">Select resource</option>
            {resources.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
          <input type="datetime-local" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} required />
          <input type="datetime-local" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} required />
          <input placeholder="Purpose" value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} required />
          <input type="number" value={form.expectedAttendees} onChange={(e) => setForm({ ...form, expectedAttendees: e.target.value })} min="1" />
          <button type="submit">Submit booking</button>
          {message && <p>{message}</p>}
        </form>
        <div className="card">
          <h3>Existing bookings</h3>
          {bookings.map(b => (
            <div key={b.id} className="list-item">
              <strong>#{b.id} - {b.resource?.name}</strong>
              <p>{b.startTime} to {b.endTime}</p>
              <p>Status: {b.status}</p>
              <div className="row gap">
                {user.role === 'ADMIN' && b.status === 'PENDING' && <>
                  <button onClick={() => decide(b.id, true)}>Approve</button>
                  <button className="secondary" onClick={() => decide(b.id, false)}>Reject</button>
                </>}
                {(user.role === 'ADMIN' || user.email === b.requestedBy?.email) && b.status !== 'CANCELLED' && (
                  <button className="secondary" onClick={() => cancel(b.id)}>Cancel</button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
