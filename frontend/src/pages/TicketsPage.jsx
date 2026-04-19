import React, { useContext, useEffect, useState } from 'react';
import { AppContext } from '../App';
import { api } from '../api';
import { AlertCircle, Clock, User, FileText, Image as ImageIcon, MessageSquare, Check, X, Trash2, ChevronDown, ChevronUp, Plus, Edit } from 'lucide-react';

const emptyForm = { title: '', resourceId: '', category: '', description: '', priority: 'MEDIUM', preferredContact: '', imageAttachments: [] };

const priorityColors = {
  LOW: '#10b981',
  MEDIUM: '#f59e0b',
  HIGH: '#f97316',
  CRITICAL: '#ef4444'
};

const statusColors = {
  OPEN: '#3b82f6',
  IN_PROGRESS: '#8b5cf6',
  RESOLVED: '#10b981',
  CLOSED: '#6b7280',
  REJECTED: '#ef4444'
};

export default function TicketsPage() {
  const { user } = useContext(AppContext);
  const [resources, setResources] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editForm, setEditForm] = useState(emptyForm);
  const [editingTicketId, setEditingTicketId] = useState(null);
  const [showEditForm, setShowEditForm] = useState(false);
  const [comments, setComments] = useState({});
  const [newComments, setNewComments] = useState({});
  const [rejectionReason, setRejectionReason] = useState('');
  const [expandedTickets, setExpandedTickets] = useState({});
  const [showForm, setShowForm] = useState(false);

  useEffect(() => { load(); }, []);
  const load = async () => {
    setResources(await api('/resources'));
    const ticketsData = await api('/tickets');
    setTickets(ticketsData);
    for (const ticket of ticketsData) {
      const ticketComments = await api(`/tickets/${ticket.id}/comments`);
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
    await api('/tickets', { method: 'POST', body: JSON.stringify(payload) });
    setForm(emptyForm);
    load();
  };

  const openEditForm = (ticket) => {
    setEditForm({
      title: ticket.title,
      resourceId: ticket.resource?.id,
      category: ticket.category,
      description: ticket.description,
      priority: ticket.priority,
      preferredContact: ticket.preferredContact,
      imageAttachments: [ticket.imageAttachment1, ticket.imageAttachment2, ticket.imageAttachment3].filter(Boolean)
    });
    setEditingTicketId(ticket.id);
    setShowEditForm(true);
  };

  const updateTicket = async (e) => {
    e.preventDefault();
    const payload = {
      ...editForm,
      resourceId: Number(editForm.resourceId),
      imageAttachment1: editForm.imageAttachments[0] || null,
      imageAttachment2: editForm.imageAttachments[1] || null,
      imageAttachment3: editForm.imageAttachments[2] || null
    };
    delete payload.imageAttachments;
    await api(`/tickets/${editingTicketId}`, { method: 'PUT', body: JSON.stringify(payload) });
    setEditForm(emptyForm);
    setEditingTicketId(null);
    setShowEditForm(false);
    load();
  };

  const deleteTicket = async (id) => {
    if (window.confirm('Are you sure you want to delete this ticket?')) {
      await api(`/tickets/${id}`, { method: 'DELETE' });
      load();
    }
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
    await api(`/tickets/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status, resolutionNotes }) });
    setRejectionReason('');
    load();
  };
  const assignSelf = async (id) => { await api(`/tickets/${id}/assign`, { method: 'PATCH', body: JSON.stringify({ technicianUserId: user.id }) }); load(); };

  const addComment = async (ticketId) => {
    if (!newComments[ticketId]?.trim()) return;
    await api(`/tickets/${ticketId}/comments`, { method: 'POST', body: JSON.stringify({ content: newComments[ticketId] }) });
    setNewComments(prev => ({ ...prev, [ticketId]: '' }));
    
    // Then call the API to persist it (don't reload, keep optimistic update)
    try {
      const savedComment = await api(`/tickets/${ticketId}/comments`, { method: 'POST', body: JSON.stringify({ content: commentContent }) }, user.email);
      console.log('Saved comment from server:', savedComment);
      // Update the optimistic comment with the real server data
      setComments(prev => ({
        ...prev,
        [ticketId]: (prev[ticketId] || []).map(c => c.id === newComment.id ? savedComment : c)
      }));
    } catch (error) {
      // If the API call fails, remove the optimistic comment
      console.error('Failed to add comment:', error);
      setComments(prev => ({
        ...prev,
        [ticketId]: (prev[ticketId] || []).filter(c => c.id !== newComment.id)
      }));
    }
  };

  const updateComment = async (ticketId, commentId, content) => {
    await api(`/tickets/${ticketId}/comments/${commentId}`, { method: 'PUT', body: JSON.stringify({ content }) });
    load();
  };

  const deleteComment = async (ticketId, commentId) => {
    await api(`/tickets/${ticketId}/comments/${commentId}`, { method: 'DELETE' });
    load();
  };

  const toggleTicketExpansion = (ticketId) => {
    setExpandedTickets(prev => ({ ...prev, [ticketId]: !prev[ticketId] }));
  };

  return (
    <div className="tickets-page">
      <div className="tickets-header">
        <div className="tickets-header-content">
          <div className="tickets-header-left">
            <h1 className="tickets-title">
              {/* <AlertCircle size={32} className="tickets-title-icon" /> */}
              Incident Tickets
            </h1>
            <p className="tickets-subtitle">Create and manage maintenance tickets</p>
          </div>
          <button 
            className="tickets-create-btn"
            onClick={() => setShowForm(true)}
          >
            {/* <FileText size={18} style={{ marginRight: '8px' }} /> */}
            Contact Student Support
          </button>
        </div>
      </div>

      {showForm && (
        <div className="tickets-form-section">
          <form className="tickets-form-card" onSubmit={createTicket}>
            <div className="tickets-form-header">
              <h3 className="tickets-form-title">
                {/* <FileText size={20} className="tickets-form-icon" /> */}
                Create New Ticket
              </h3>
              <button 
                type="button" 
                className="tickets-form-close-btn"
                onClick={() => setShowForm(false)}
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="form-group">
              <label className="form-label">Title *</label>
              <input 
                className="form-input" 
                placeholder="Brief title for the issue" 
                value={form.title} 
                onChange={(e) => setForm({ ...form, title: e.target.value })} 
                required 
              />
            </div>

            <div className="form-group">
              <label className="form-label">Resource *</label>
              <select 
                className="form-select" 
                value={form.resourceId} 
                onChange={(e) => setForm({ ...form, resourceId: e.target.value })} 
                required
              >
                <option value="">Select resource</option>
                {resources.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Category *</label>
              <select 
                className="form-select" 
                value={form.category} 
                onChange={(e) => setForm({ ...form, category: e.target.value })} 
                required
              >
                <option value="">Select category</option>
                <option value="Equipment">Equipment</option>
                <option value="Software">Software</option>
                <option value="Network">Network</option>
                <option value="Facilities">Facilities</option>
                <option value="Security">Security</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Description *</label>
              <textarea 
                className="form-textarea" 
                placeholder="Describe the issue in detail..." 
                value={form.description} 
                onChange={(e) => setForm({ ...form, description: e.target.value })} 
                required 
              />
            </div>

            <div className="form-group">
              <label className="form-label">Priority</label>
              <select 
                className="form-select" 
                value={form.priority} 
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
                <option value="CRITICAL">CRITICAL</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Preferred Contact *</label>
              <input 
                className="form-input" 
                placeholder="Email or phone number" 
                value={form.preferredContact} 
                onChange={(e) => setForm({ ...form, preferredContact: e.target.value })} 
                required 
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <ImageIcon size={16} style={{ marginRight: '8px' }} />
                Image Attachments (up to 3)
              </label>
              <input 
                className="form-file-input" 
                type="file" 
                accept="image/*" 
                multiple 
                onChange={handleImageUpload} 
              />
              {form.imageAttachments.length > 0 && (
                <div className="image-previews">
                  {form.imageAttachments.map((img, idx) => (
                    <img key={idx} src={img} alt={`Preview ${idx + 1}`} className="image-preview" />
                  ))}
                </div>
              )}
            </div>

            <button type="submit" className="tickets-submit-btn">
              {/* <AlertCircle size={18} /> */}
              Submit
            </button>
          </form>
        </div>
      )}

      {showEditForm && (
        <div className="tickets-form-section">
          <form className="tickets-form-card" onSubmit={updateTicket}>
            <div className="tickets-form-header">
              <h3 className="tickets-form-title">
                Edit Ticket
              </h3>
              <button
                type="button"
                className="tickets-form-close-btn"
                onClick={() => setShowEditForm(false)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="form-group">
              <label className="form-label">Title *</label>
              <input
                className="form-input"
                placeholder="Brief title for the issue"
                value={editForm.title}
                onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Resource *</label>
              <select
                className="form-select"
                value={editForm.resourceId}
                onChange={(e) => setEditForm({ ...editForm, resourceId: e.target.value })}
                required
              >
                <option value="">Select resource</option>
                {resources.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Category *</label>
              <select
                className="form-select"
                value={editForm.category}
                onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                required
              >
                <option value="">Select category</option>
                <option value="Equipment">Equipment</option>
                <option value="Software">Software</option>
                <option value="Network">Network</option>
                <option value="Facilities">Facilities</option>
                <option value="Security">Security</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Description *</label>
              <textarea
                className="form-textarea"
                placeholder="Describe the issue in detail..."
                value={editForm.description}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Priority</label>
              <select
                className="form-select"
                value={editForm.priority}
                onChange={(e) => setEditForm({ ...editForm, priority: e.target.value })}
              >
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
                <option value="CRITICAL">CRITICAL</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Preferred Contact *</label>
              <input
                className="form-input"
                placeholder="Email or phone number"
                value={editForm.preferredContact}
                onChange={(e) => setEditForm({ ...editForm, preferredContact: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <ImageIcon size={16} style={{ marginRight: '8px' }} />
                Image Attachments (up to 3)
              </label>
              <input
                className="form-file-input"
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => {
                  const files = Array.from(e.target.files).slice(0, 3);
                  if (files.length > 0) {
                    Promise.all(files.map(file => {
                      return new Promise((resolve) => {
                        const reader = new FileReader();
                        reader.onloadend = () => resolve(reader.result);
                        reader.readAsDataURL(file);
                      });
                    })).then(imageDataArray => {
                      setEditForm({ ...editForm, imageAttachments: imageDataArray });
                    });
                  }
                }}
              />
              {editForm.imageAttachments.length > 0 && (
                <div className="image-previews">
                  {editForm.imageAttachments.map((img, idx) => (
                    <img key={idx} src={img} alt={`Preview ${idx + 1}`} className="image-preview" />
                  ))}
                </div>
              )}
            </div>

            <button type="submit" className="tickets-submit-btn">
              Submit
            </button>
          </form>
        </div>
      )}

      <div className="tickets-list-section">
          <div className="tickets-list-card">
            <h3 className="tickets-list-title">
              <FileText size={20} className="tickets-list-icon" />
              My Tickets
            </h3>
            
            {tickets.length === 0 ? (
              <div className="tickets-empty">
                <AlertCircle size={48} className="tickets-empty-icon" />
                <p>No tickets found</p>
              </div>
            ) : (
              <div className="tickets-list">
                {tickets.map(t => (
                  <div key={t.id} className="ticket-card">
                    <div className="ticket-header" onClick={() => toggleTicketExpansion(t.id)}>
                      <div className="ticket-header-left">
                        <span className="ticket-title">{t.title}</span>
                        {/* <span className="ticket-category">{t.category}</span> */}
                      </div>
                      <div className="ticket-header-right">
                        <span
                          className="ticket-status-badge"
                          style={{ backgroundColor: statusColors[t.status] }}
                        >
                          {t.status}
                        </span>
                        <span
                          className="ticket-priority-badge"
                          style={{ backgroundColor: priorityColors[t.priority] }}
                        >
                          {t.priority}
                        </span>
                        {t.createdBy?.id === user.id && t.status === 'OPEN' && (
                          <>
                            <Edit
                              size={18}
                              className="ticket-edit-icon"
                              onClick={(e) => { e.stopPropagation(); openEditForm(t); }}
                            />
                            <Trash2
                              size={18}
                              className="ticket-delete-icon"
                              onClick={(e) => { e.stopPropagation(); deleteTicket(t.id); }}
                            />
                          </>
                        )}
                        {expandedTickets[t.id] ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                      </div>
                    </div>

                    {expandedTickets[t.id] && (
                      <div className="ticket-details">
                        <p className="ticket-description">{t.description}</p>
                        
                        <div className="ticket-meta">
                          <div className="ticket-meta-item">
                            <User size={16} className="ticket-meta-icon" />
                            <span>Assigned: {t.assignedTo?.fullName || 'Not assigned'}</span>
                          </div>
                        </div>

                        {t.resolutionNotes && (
                          <div className="ticket-resolution">
                            <strong>Resolution Notes:</strong> {t.resolutionNotes}
                          </div>
                        )}

                        {(t.imageAttachment1 || t.imageAttachment2 || t.imageAttachment3) && (
                          <div className="ticket-attachments">
                            <h4>Attachments</h4>
                            <div className="ticket-attachments-grid">
                              {t.imageAttachment1 && <img src={t.imageAttachment1} alt="Attachment 1" className="ticket-attachment-img" />}
                              {t.imageAttachment2 && <img src={t.imageAttachment2} alt="Attachment 2" className="ticket-attachment-img" />}
                              {t.imageAttachment3 && <img src={t.imageAttachment3} alt="Attachment 3" className="ticket-attachment-img" />}
                            </div>
                          </div>
                        )}

                        <div className="ticket-actions">
                          {user.role === 'TECHNICIAN' && !t.assignedTo && (
                            <button className="ticket-action-btn assign" onClick={() => assignSelf(t.id)}>
                              <User size={16} />
                              Assign to me
                            </button>
                          )}
                          {(user.role === 'TECHNICIAN' || user.role === 'ADMIN') && (
                            <>
                              <button className="ticket-action-btn progress" onClick={() => updateStatus(t.id, 'IN_PROGRESS')}>
                                In Progress
                              </button>
                              <button className="ticket-action-btn resolve" onClick={() => updateStatus(t.id, 'RESOLVED')}>
                                <Check size={16} />
                                Resolve
                              </button>
                              <button className="ticket-action-btn close" onClick={() => updateStatus(t.id, 'CLOSED')}>
                                Close
                              </button>
                              {user.role === 'ADMIN' && (
                                <>
                                  <button className="ticket-action-btn reject" onClick={() => updateStatus(t.id, 'REJECTED')}>
                                    <X size={16} />
                                    Reject
                                  </button>
                                  <input 
                                    className="ticket-rejection-input" 
                                    placeholder="Rejection reason" 
                                    value={rejectionReason} 
                                    onChange={(e) => setRejectionReason(e.target.value)}
                                    onClick={(e) => e.stopPropagation()}
                                  />
                                </>
                              )}
                            </>
                          )}
                        </div>

                        <div className="ticket-comments">
                          <h4>
                            <MessageSquare size={16} style={{ marginRight: '8px' }} />
                            Comments
                          </h4>
                          <div className="ticket-comment-input">
                            <input 
                              className="ticket-comment-field" 
                              placeholder="Add a comment..." 
                              value={newComments[t.id] || ''} 
                              onChange={(e) => setNewComments(prev => ({ ...prev, [t.id]: e.target.value }))}
                              onClick={(e) => e.stopPropagation()}
                            />
                            <button 
                              className="ticket-comment-btn" 
                              onClick={(e) => { e.stopPropagation(); addComment(t.id); }}
                            >
                              Add
                            </button>
                          </div>
                          <div className="ticket-comments-list">
                            {comments[t.id]?.map(c => (
                              <div key={c.id} className="ticket-comment">
                                <div className="ticket-comment-header">
                                  <User size={16} className="ticket-comment-icon" />
                                  <span className="ticket-comment-author">{c.author?.fullName}</span>
                                </div>
                                <p className="ticket-comment-content">{c.content}</p>
                                {(c.author?.id === user.id || user.role === 'ADMIN') && (
                                  <div className="ticket-comment-actions">
                                    {c.author?.id === user.id && (
                                      <>
                                        <button 
                                          className="ticket-comment-action-btn" 
                                          onClick={(e) => { e.stopPropagation(); updateComment(t.id, c.id, prompt('Edit comment:', c.content)); }}
                                        >
                                          Edit
                                        </button>
                                        <button 
                                          className="ticket-comment-action-btn delete" 
                                          onClick={(e) => { e.stopPropagation(); deleteComment(t.id, c.id); }}
                                        >
                                          <Trash2 size={14} />
                                        </button>
                                      </>
                                    )}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
    </div>
  );
}
