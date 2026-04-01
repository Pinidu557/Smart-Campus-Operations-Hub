import React, { useContext, useEffect, useState } from 'react';
import { AppContext } from '../App';
import { api } from '../api';

const emptyForm = { resourceId: '', category: '', description: '', priority: 'MEDIUM', preferredContact: '' };

export default function TicketsPage() {
  const { user } = useContext(AppContext);
  const [resources, setResources] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => { load(); }, []);
  const load = async () => {
    setResources(await api('/resources', {}, user.email));
    setTickets(await api('/tickets', {}, user.email));
  };

  const createTicket = async (e) => {
    e.preventDefault();
    await api('/tickets', { method: 'POST', body: JSON.stringify({ ...form, resourceId: Number(form.resourceId) }) }, user.email);
    setForm(emptyForm);
    load();
  };

  const updateStatus = async (id, status) => { await api(`/tickets/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status, resolutionNotes: status === 'RESOLVED' ? 'Fixed and verified' : '' }) }, user.email); load(); };
  const assignSelf = async (id) => { await api(`/tickets/${id}/assign`, { method: 'PATCH', body: JSON.stringify({ technicianUserId: user.id }) }, user.email); load(); };

  return (
    <div>
      <h1>Tickets</h1>
      <div className="grid two">
        <form className="card" onSubmit={createTicket}>
          <h3>Create incident ticket</h3>
          <select value={form.resourceId} onChange={(e) => setForm({ ...form, resourceId: e.target.value })} required>
            <option value="">Select resource</option>
            {resources.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
          <input placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required />
          <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
          <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
            <option>LOW</option><option>MEDIUM</option><option>HIGH</option><option>CRITICAL</option>
          </select>
          <input placeholder="Preferred contact" value={form.preferredContact} onChange={(e) => setForm({ ...form, preferredContact: e.target.value })} required />
          <button type="submit">Create ticket</button>
        </form>
        <div className="card">
          <h3>Ticket list</h3>
          {tickets.map(t => (
            <div className="list-item" key={t.id}>
              <strong>#{t.id} - {t.category}</strong>
              <p>{t.description}</p>
              <p>Status: {t.status} | Priority: {t.priority}</p>
              <p>Assigned: {t.assignedTo?.fullName || 'Not assigned'}</p>
              <div className="row gap">
                {user.role === 'TECHNICIAN' && !t.assignedTo && <button onClick={() => assignSelf(t.id)}>Assign to me</button>}
                {(user.role === 'TECHNICIAN' || user.role === 'ADMIN') && <>
                  <button onClick={() => updateStatus(t.id, 'IN_PROGRESS')}>In Progress</button>
                  <button onClick={() => updateStatus(t.id, 'RESOLVED')}>Resolve</button>
                </>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
