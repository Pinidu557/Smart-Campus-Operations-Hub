import React, { useContext, useEffect, useState } from 'react';
import { AppContext } from '../App';
import { api } from '../api';

const emptyForm = { resourceId: '', category: '', description: '', priority: 'MEDIUM', preferredContact: '', imageAttachments: [] };

export default function TicketsPage() {
  const { user } = useContext(AppContext);
  const [resources, setResources] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [comments, setComments] = useState({});
  const [newComments, setNewComments] = useState({});
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => { load(); }, []);
  const load = async () => {
    setResources(await api('/resources', {}, user.email));
    const ticketsData = await api('/tickets', {}, user.email);
    setTickets(ticketsData);
    for (const ticket of ticketsData) {
      const ticketComments = await api(`/tickets/${ticket.id}/comments`, {}, user.email);
      setComments(prev => ({ ...prev, [ticket.id]: ticketComments }));
    }
  };

  const createTicket = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      resourceId: Number(form.resourceId),
      imageAttachment1: form.imageAttachments[0] || null,
      imageAttachment2: form.imageAttachments[1] || null,
      imageAttachment3: form.imageAttachments[2] || null
    };
    delete payload.imageAttachments;
    await api('/tickets', { method: 'POST', body: JSON.stringify(payload) }, user.email);
    setForm(emptyForm);
    load();
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files).slice(0, 3);
    if (files.length > 0) {
      Promise.all(files.map(file => {
        return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.readAsDataURL(file);
        });
      })).then(imageDataArray => {
        setForm({ ...form, imageAttachments: imageDataArray });
      });
    }
  };

  const updateStatus = async (id, status) => {
    const resolutionNotes = status === 'REJECTED' ? rejectionReason : (status === 'RESOLVED' ? 'Fixed and verified' : '');
    await api(`/tickets/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status, resolutionNotes }) }, user.email);
    setRejectionReason('');
    load();
  };
  const assignSelf = async (id) => { await api(`/tickets/${id}/assign`, { method: 'PATCH', body: JSON.stringify({ technicianUserId: user.id }) }, user.email); load(); };

  const addComment = async (ticketId) => {
    if (!newComments[ticketId]?.trim()) return;
    await api(`/tickets/${ticketId}/comments`, { method: 'POST', body: JSON.stringify({ content: newComments[ticketId] }) }, user.email);
    setNewComments(prev => ({ ...prev, [ticketId]: '' }));
    load();
  };

  const updateComment = async (ticketId, commentId, content) => {
    await api(`/tickets/${ticketId}/comments/${commentId}`, { method: 'PUT', body: JSON.stringify({ content }) }, user.email);
    load();
  };

  const deleteComment = async (ticketId, commentId) => {
    await api(`/tickets/${ticketId}/comments/${commentId}`, { method: 'DELETE' }, user.email);
    load();
  };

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
          <div>
            <label>Image Attachments (up to 3):</label>
            <input type="file" accept="image/*" multiple onChange={handleImageUpload} />
          </div>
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
              {t.resolutionNotes && <p>Resolution Notes: {t.resolutionNotes}</p>}
              {(t.imageAttachment1 || t.imageAttachment2 || t.imageAttachment3) && (
                <div>
                  <p>Attachments:</p>
                  {t.imageAttachment1 && <img src={t.imageAttachment1} alt="Attachment 1" style={{ maxWidth: '100px', maxHeight: '100px', margin: '5px' }} />}
                  {t.imageAttachment2 && <img src={t.imageAttachment2} alt="Attachment 2" style={{ maxWidth: '100px', maxHeight: '100px', margin: '5px' }} />}
                  {t.imageAttachment3 && <img src={t.imageAttachment3} alt="Attachment 3" style={{ maxWidth: '100px', maxHeight: '100px', margin: '5px' }} />}
                </div>
              )}
              <div className="row gap">
                {user.role === 'TECHNICIAN' && !t.assignedTo && <button onClick={() => assignSelf(t.id)}>Assign to me</button>}
                {(user.role === 'TECHNICIAN' || user.role === 'ADMIN') && <>
                  <button onClick={() => updateStatus(t.id, 'IN_PROGRESS')}>In Progress</button>
                  <button onClick={() => updateStatus(t.id, 'RESOLVED')}>Resolve</button>
                  <button onClick={() => updateStatus(t.id, 'CLOSED')}>Close</button>
                  {user.role === 'ADMIN' && (
                    <>
                      <button onClick={() => updateStatus(t.id, 'REJECTED')}>Reject</button>
                      <input 
                        placeholder="Rejection reason" 
                        value={rejectionReason} 
                        onChange={(e) => setRejectionReason(e.target.value)} 
                        style={{ width: '200px' }}
                      />
                    </>
                  )}
                </>}
              </div>
              <div style={{ marginTop: '1rem' }}>
                <h4>Comments</h4>
                <div style={{ marginBottom: '0.5rem' }}>
                  <input 
                    placeholder="Add a comment..." 
                    value={newComments[t.id] || ''} 
                    onChange={(e) => setNewComments(prev => ({ ...prev, [t.id]: e.target.value }))}
                    style={{ width: '70%' }}
                  />
                  <button onClick={() => addComment(t.id)}>Add</button>
                </div>
                {comments[t.id]?.map(c => (
                  <div key={c.id} style={{ padding: '0.5rem', background: '#f9fafb', margin: '0.25rem 0', borderRadius: '5px' }}>
                    <strong>{c.author?.fullName}</strong>: {c.content}
                    {(c.author?.id === user.id || user.role === 'ADMIN') && (
                      <div style={{ marginTop: '0.25rem' }}>
                        {c.author?.id === user.id && (
                          <>
                            <button onClick={() => updateComment(t.id, c.id, prompt('Edit comment:', c.content))}>Edit</button>
                            <button onClick={() => deleteComment(t.id, c.id)}>Delete</button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
