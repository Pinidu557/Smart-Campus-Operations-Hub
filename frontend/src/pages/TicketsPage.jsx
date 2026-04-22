import React, { useContext, useEffect, useState } from "react";
import { AppContext } from "../App";
import { api } from "../api";
import {
  AlertCircle,
  Clock,
  Search,
  User,
  FileText,
  Image as ImageIcon,
  MessageSquare,
  Check,
  X,
  Trash2,
  ChevronDown,
  ChevronUp,
  Plus,
  Edit,
} from "lucide-react";

const emptyForm = {
  title: "",
  resourceId: "",
  category: "",
  description: "",
  priority: "MEDIUM",
  preferredContact: "",
  imageAttachments: [],
};

const priorityColors = {
  LOW: "#10b981",
  MEDIUM: "#f59e0b",
  HIGH: "#f97316",
  CRITICAL: "#ef4444",
};

const statusColors = {
  OPEN: "#3b82f6",
  IN_PROGRESS: "#8b5cf6",
  RESOLVED: "#10b981",
  CLOSED: "#6b7280",
  REJECTED: "#ef4444",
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
  const [rejectionReason, setRejectionReason] = useState("");
  const [expandedTickets, setExpandedTickets] = useState({});
  const [showForm, setShowForm] = useState(false);
  const [errors, setErrors] = useState({});
  const [showGeneralError, setShowGeneralError] = useState(false);
  const [selectedActions, setSelectedActions] = useState({});
  const [technicians, setTechnicians] = useState([]);
  const [selectedTechnicians, setSelectedTechnicians] = useState({});
  const [resolutionNotes, setResolutionNotes] = useState({});
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAdminTicketId, setSelectedAdminTicketId] = useState(null);

  const statusFilteredTickets =
    statusFilter === "ALL"
      ? tickets
      : tickets.filter((ticket) => ticket.status === statusFilter);

  const filteredTickets = statusFilteredTickets.filter((ticket) => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return true;

    const searchableText = [
      ticket.title,
      ticket.description,
      ticket.category,
      ticket.status,
      ticket.resource?.name,
      ticket.createdBy?.fullName,
      ticket.createdBy?.email,
      ticket.assignedTo?.fullName,
      ticket.assignedTo?.email,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return searchableText.includes(query);
  });

  const selectedAdminTicket = selectedAdminTicketId
    ? tickets.find((ticket) => ticket.id === selectedAdminTicketId)
    : null;

  const formatSubmittedDate = (dateValue) => {
    if (!dateValue) return "N/A";
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return "N/A";
    return date.toLocaleString();
  };

  const formatCompactDate = (dateValue) => {
    if (!dateValue) return "N/A";
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return "N/A";
    return date.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  useEffect(() => {
    setTickets([]);
    setComments({});
    load();
  }, [user]);
  const load = async () => {
    setResources(await api("/resources"));
    const ticketsData = await api("/tickets");
    setTickets(ticketsData);
    const techniciansData = await api("/users?role=TECHNICIAN");
    setTechnicians(techniciansData);
    for (const ticket of ticketsData) {
      const ticketComments = await api(`/tickets/${ticket.id}/comments`);
      setComments((prev) => ({ ...prev, [ticket.id]: ticketComments }));
    }
  };

  const validateForm = (formData) => {
    const newErrors = {};
    if (!formData.title || formData.title.trim().length < 3) {
      newErrors.title = "Title must be at least 3 characters";
    } else if (formData.title.length > 100) {
      newErrors.title = "Title must not exceed 100 characters";
    } else if (!/[a-zA-Z]/.test(formData.title)) {
      newErrors.title = "Title must contain at least one letter";
    }
    if (!formData.resourceId) {
      newErrors.resourceId = "Resource is required";
    }
    if (!formData.category) {
      newErrors.category = "Category is required";
    }
    if (!formData.description || formData.description.trim().length < 10) {
      newErrors.description = "Description must be at least 10 characters";
    } else if (formData.description.length > 1200) {
      newErrors.description = "Description must not exceed 1200 characters";
    } else if (!/[a-zA-Z]/.test(formData.description)) {
      newErrors.description = "Description must contain at least one letter";
    }
    if (!formData.priority) {
      newErrors.priority = "Priority is required";
    }
    if (
      !formData.preferredContact ||
      formData.preferredContact.trim().length === 0
    ) {
      newErrors.preferredContact =
        "Email address must be a valid email (example@gmail.com)";
    } else {
      const contact = formData.preferredContact.trim();
      const isEmail = /^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(
        contact,
      );
      if (!isEmail) {
        newErrors.preferredContact =
          "Email address must be a valid email (example@gmail.com)";
      }
    }
    return newErrors;
  };

  const createTicket = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setShowGeneralError(true);
      setTimeout(() => setShowGeneralError(false), 3000);
      return;
    }
    setErrors({});
    setShowGeneralError(false);
    const payload = {
      ...form,
      resourceId: Number(form.resourceId),
      imageAttachment1: form.imageAttachments[0] || null,
      imageAttachment2: form.imageAttachments[1] || null,
      imageAttachment3: form.imageAttachments[2] || null,
    };
    delete payload.imageAttachments;
    await api("/tickets", { method: "POST", body: JSON.stringify(payload) });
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
      imageAttachments: [
        ticket.imageAttachment1,
        ticket.imageAttachment2,
        ticket.imageAttachment3,
      ].filter(Boolean),
    });
    setEditingTicketId(ticket.id);
    setShowEditForm(true);
  };

  const updateTicket = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm(editForm);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setShowGeneralError(true);
      setTimeout(() => setShowGeneralError(false), 3000);
      return;
    }
    setErrors({});
    setShowGeneralError(false);
    const payload = {
      ...editForm,
      resourceId: Number(editForm.resourceId),
      imageAttachment1: editForm.imageAttachments[0] || null,
      imageAttachment2: editForm.imageAttachments[1] || null,
      imageAttachment3: editForm.imageAttachments[2] || null,
    };
    delete payload.imageAttachments;
    await api(`/tickets/${editingTicketId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    setEditForm(emptyForm);
    setEditingTicketId(null);
    setShowEditForm(false);
    load();
  };

  const deleteTicket = async (id) => {
    if (window.confirm("Are you sure you want to delete this ticket?")) {
      await api(`/tickets/${id}`, { method: "DELETE" });
      load();
    }
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files).slice(0, 3);
    if (files.length > 0) {
      Promise.all(
        files.map((file) => {
          return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.readAsDataURL(file);
          });
        }),
      ).then((imageDataArray) => {
        setForm({ ...form, imageAttachments: imageDataArray });
      });
    }
  };

  const updateStatus = async (id, status) => {
    const resolutionNotes =
      status === "REJECTED"
        ? rejectionReason
        : status === "RESOLVED"
          ? "Fixed and verified"
          : "";
    await api(`/tickets/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status, resolutionNotes }),
    });
    setRejectionReason("");
    load();
  };
  const assignSelf = async (id) => {
    await api(`/tickets/${id}/assign`, {
      method: "PATCH",
      body: JSON.stringify({ technicianUserId: user.id }),
    });
    load();
  };
  const assignTechnician = async (id, technicianId, notes) => {
    await api(`/tickets/${id}/assign`, {
      method: "PATCH",
      body: JSON.stringify({ technicianUserId: technicianId }),
    });
    await api(`/tickets/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status: "IN_PROGRESS", resolutionNotes: notes }),
    });
    load();
  };

  const addComment = async (ticketId) => {
    if (!newComments[ticketId]?.trim()) return;
    const commentContent = newComments[ticketId];
    setNewComments((prev) => ({ ...prev, [ticketId]: "" }));

    // Optimistic update - add comment immediately to UI
    const optimisticComment = {
      id: Date.now(), // Temporary ID
      content: commentContent,
      author: user,
      createdAt: new Date().toISOString(),
    };
    setComments((prev) => ({
      ...prev,
      [ticketId]: [...(prev[ticketId] || []), optimisticComment],
    }));

    // Then call the API to persist it
    try {
      const savedComment = await api(`/tickets/${ticketId}/comments`, {
        method: "POST",
        body: JSON.stringify({ content: commentContent }),
      });
      // Replace optimistic comment with real server data
      setComments((prev) => ({
        ...prev,
        [ticketId]: (prev[ticketId] || []).map((c) =>
          c.id === optimisticComment.id ? savedComment : c,
        ),
      }));
    } catch (error) {
      // If the API call fails, remove the optimistic comment
      console.error("Failed to add comment:", error);
      setComments((prev) => ({
        ...prev,
        [ticketId]: (prev[ticketId] || []).filter(
          (c) => c.id !== optimisticComment.id,
        ),
      }));
    }
  };

  const updateComment = async (ticketId, commentId, content) => {
    await api(`/tickets/${ticketId}/comments/${commentId}`, {
      method: "PUT",
      body: JSON.stringify({ content }),
    });
    load();
  };

  const deleteComment = async (ticketId, commentId) => {
    await api(`/tickets/${ticketId}/comments/${commentId}`, {
      method: "DELETE",
    });
    load();
  };

  const toggleTicketExpansion = (ticketId) => {
    setExpandedTickets((prev) => ({ ...prev, [ticketId]: !prev[ticketId] }));
  };

  const openAdminTicketModal = (ticketId) => {
    setSelectedAdminTicketId(ticketId);
  };

  const closeAdminTicketModal = () => {
    setSelectedAdminTicketId(null);
  };

  const renderTicketDetails = (t) => (
    <div className="ticket-details">
      <section className="ticket-section">
        <h4 className="ticket-section-title">Issue Summary</h4>
        <p className="ticket-description">{t.description}</p>
      </section>

      {user.role === "ADMIN" && (
        <section className="ticket-section">
          <div className="ticket-admin-panel">
            <div className="ticket-admin-panel-title">
              Student and Ticket Details
            </div>
            <div className="ticket-admin-grid">
              <div className="ticket-admin-field">
                <span className="ticket-admin-label">Student Name</span>
                <span className="ticket-admin-value">
                  {t.createdBy?.fullName || "Unknown"}
                </span>
              </div>
              <div className="ticket-admin-field">
                <span className="ticket-admin-label">Student Email</span>
                <span className="ticket-admin-value">
                  {t.createdBy?.email || "Not provided"}
                </span>
              </div>
              <div className="ticket-admin-field">
                <span className="ticket-admin-label">Preferred Contact</span>
                <span className="ticket-admin-value">
                  {t.preferredContact || "Not provided"}
                </span>
              </div>
              <div className="ticket-admin-field">
                <span className="ticket-admin-label">Resource</span>
                <span className="ticket-admin-value">
                  {t.resource?.name || "Not specified"}
                </span>
              </div>
              <div className="ticket-admin-field">
                <span className="ticket-admin-label">Category</span>
                <span className="ticket-admin-value">
                  {t.category || "Not specified"}
                </span>
              </div>
              <div className="ticket-admin-field">
                <span className="ticket-admin-label">Ticket ID</span>
                <span className="ticket-admin-value">#{t.id}</span>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="ticket-section">
        <h4 className="ticket-section-title">Workflow Details</h4>
        <div className="ticket-key-details">
          <div className="ticket-info-chip">
            <Clock size={16} className="ticket-info-icon" />
            <div className="ticket-info-content">
              <span className="ticket-info-label">Submitted</span>
              <span className="ticket-info-value">
                {formatSubmittedDate(t.createdAt)}
              </span>
            </div>
          </div>
          <div
            className={`ticket-info-chip ${t.assignedTo ? "ticket-info-chip-assigned" : "ticket-info-chip-unassigned"}`}
          >
            <User size={16} className="ticket-info-icon" />
            <div className="ticket-info-content">
              <span className="ticket-info-label">Assigned Technician</span>
              <span className="ticket-info-value">
                {t.assignedTo?.fullName || "Not assigned yet"}
              </span>
            </div>
          </div>
        </div>
      </section>

      {t.resolutionNotes && (
        <section className="ticket-section">
          <h4 className="ticket-section-title">Resolution</h4>
          <div className="ticket-resolution">
            <strong>Resolution Notes:</strong> {t.resolutionNotes}
          </div>
        </section>
      )}

      {(t.imageAttachment1 || t.imageAttachment2 || t.imageAttachment3) && (
        <section className="ticket-section">
          <h4 className="ticket-section-title">Attachments</h4>
          <div className="ticket-attachments">
            <div className="ticket-attachments-grid">
              {t.imageAttachment1 && (
                <img
                  src={t.imageAttachment1}
                  alt="Attachment 1"
                  className="ticket-attachment-img"
                />
              )}
              {t.imageAttachment2 && (
                <img
                  src={t.imageAttachment2}
                  alt="Attachment 2"
                  className="ticket-attachment-img"
                />
              )}
              {t.imageAttachment3 && (
                <img
                  src={t.imageAttachment3}
                  alt="Attachment 3"
                  className="ticket-attachment-img"
                />
              )}
            </div>
          </div>
        </section>
      )}

      <section className="ticket-section">
        <h4 className="ticket-section-title">Actions</h4>
        <div className="ticket-actions">
          {user.role === "TECHNICIAN" && !t.assignedTo && (
            <button
              className="ticket-action-btn assign"
              onClick={() => assignSelf(t.id)}
            >
              <User size={16} />
              Assign to me
            </button>
          )}
          {user.role === "ADMIN" && (
            <div className="ticket-action-dropdown">
              <select
                className="ticket-action-select"
                value={selectedActions[t.id] || ""}
                onChange={(e) => {
                  const action = e.target.value;
                  setSelectedActions((prev) => ({
                    ...prev,
                    [t.id]: action,
                  }));
                }}
              >
                <option value="">Select Action</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolve</option>
                <option value="CLOSED">Close</option>
                <option value="REJECTED">Reject</option>
              </select>
              {selectedActions[t.id] === "IN_PROGRESS" && (
                <>
                  <select
                    className="ticket-action-select"
                    value={selectedTechnicians[t.id] || ""}
                    onChange={(e) => {
                      setSelectedTechnicians((prev) => ({
                        ...prev,
                        [t.id]: e.target.value,
                      }));
                    }}
                  >
                    <option value="">Select Technician</option>
                    {technicians.map((tech) => (
                      <option key={tech.id} value={tech.id}>
                        {tech.fullName}
                      </option>
                    ))}
                  </select>
                  <input
                    className="ticket-rejection-input"
                    placeholder="Resolution notes (optional)"
                    value={resolutionNotes[t.id] || ""}
                    onChange={(e) =>
                      setResolutionNotes((prev) => ({
                        ...prev,
                        [t.id]: e.target.value,
                      }))
                    }
                  />
                  <button
                    className="ticket-action-btn submit-reject"
                    onClick={() => {
                      if (selectedTechnicians[t.id]) {
                        assignTechnician(
                          t.id,
                          selectedTechnicians[t.id],
                          resolutionNotes[t.id],
                        );
                        setSelectedActions((prev) => ({
                          ...prev,
                          [t.id]: "",
                        }));
                        setSelectedTechnicians((prev) => ({
                          ...prev,
                          [t.id]: "",
                        }));
                        setResolutionNotes((prev) => ({
                          ...prev,
                          [t.id]: "",
                        }));
                      } else {
                        alert("Please select a technician");
                      }
                    }}
                  >
                    Submit
                  </button>
                </>
              )}
              {selectedActions[t.id] === "RESOLVED" && (
                <button
                  className="ticket-action-btn submit-reject"
                  onClick={() => {
                    updateStatus(t.id, "RESOLVED");
                    setSelectedActions((prev) => ({
                      ...prev,
                      [t.id]: "",
                    }));
                  }}
                >
                  Submit
                </button>
              )}
              {selectedActions[t.id] === "CLOSED" && (
                <button
                  className="ticket-action-btn submit-reject"
                  onClick={() => {
                    updateStatus(t.id, "CLOSED");
                    setSelectedActions((prev) => ({
                      ...prev,
                      [t.id]: "",
                    }));
                  }}
                >
                  Submit
                </button>
              )}
              {selectedActions[t.id] === "REJECTED" && (
                <>
                  <input
                    className="ticket-rejection-input"
                    placeholder="Rejection reason (required)"
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                  />
                  <button
                    className="ticket-action-btn submit-reject"
                    onClick={() => {
                      if (rejectionReason.trim()) {
                        updateStatus(t.id, "REJECTED");
                        setSelectedActions((prev) => ({
                          ...prev,
                          [t.id]: "",
                        }));
                        setRejectionReason("");
                      } else {
                        alert("Please enter a rejection reason");
                      }
                    }}
                  >
                    Submit
                  </button>
                </>
              )}
            </div>
          )}
          {user.role === "TECHNICIAN" && t.assignedTo && (
            <>
              <button
                className="ticket-action-btn progress"
                onClick={() => updateStatus(t.id, "IN_PROGRESS")}
              >
                In Progress
              </button>
              <button
                className="ticket-action-btn resolve"
                onClick={() => updateStatus(t.id, "RESOLVED")}
              >
                <Check size={16} />
                Resolve
              </button>
              <button
                className="ticket-action-btn close"
                onClick={() => updateStatus(t.id, "CLOSED")}
              >
                Close
              </button>
            </>
          )}
        </div>
      </section>

      <section className="ticket-section">
        <h4 className="ticket-section-title">
          <MessageSquare size={16} style={{ marginRight: "8px" }} />
          Comments
        </h4>
        <div className="ticket-comments">
          <div className="ticket-comment-input">
            <input
              className="ticket-comment-field"
              placeholder="Add a comment..."
              value={newComments[t.id] || ""}
              onChange={(e) =>
                setNewComments((prev) => ({
                  ...prev,
                  [t.id]: e.target.value,
                }))
              }
            />
            <button
              className="ticket-comment-btn"
              onClick={() => addComment(t.id)}
            >
              Add
            </button>
          </div>
          <div className="ticket-comments-list">
            {comments[t.id]?.map((c) => (
              <div key={c.id} className="ticket-comment">
                <div className="ticket-comment-header">
                  <User size={16} className="ticket-comment-icon" />
                  <span className="ticket-comment-author">
                    {c.author?.role === "ADMIN" ? "Admin" : c.author?.fullName}
                  </span>
                </div>
                <p className="ticket-comment-content">{c.content}</p>
                {(c.author?.id === user.id || user.role === "ADMIN") && (
                  <div className="ticket-comment-actions">
                    {c.author?.id === user.id && (
                      <>
                        <button
                          className="ticket-comment-action-btn"
                          onClick={() =>
                            updateComment(
                              t.id,
                              c.id,
                              prompt("Edit comment:", c.content),
                            )
                          }
                        >
                          Edit
                        </button>
                        <button
                          className="ticket-comment-action-btn delete"
                          onClick={() => deleteComment(t.id, c.id)}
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
      </section>
    </div>
  );

  return (
    <div className="tickets-page">
      <div className="tickets-header">
        <div className="tickets-header-content">
          <div className="tickets-header-left">
            <h1 className="tickets-title">
              {/* <AlertCircle size={32} className="tickets-title-icon" /> */}
              {user.role === "ADMIN"
                ? "Manage Incident Tickets"
                : "Incident Tickets"}
            </h1>
            <p className="tickets-subtitle">
              {user.role === "ADMIN"
                ? "View and manage all submitted tickets"
                : "Create and manage maintenance tickets"}
            </p>
          </div>
          {user.role !== "ADMIN" && (
            <button
              className="tickets-create-btn"
              onClick={() => setShowForm(true)}
            >
              {/* <FileText size={18} style={{ marginRight: '8px' }} /> */}
              Contact Student Support
            </button>
          )}
        </div>
      </div>

      {showForm && user.role !== "ADMIN" && (
        <div className="tickets-form-section">
          <form
            className="tickets-form-card"
            onSubmit={createTicket}
            noValidate
          >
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

            {showGeneralError && (
              <div className="form-general-error">
                Please fill all required fields correctly
              </div>
            )}

            <div className="form-group">
              <label className="form-label">
                Title <span className="required">*</span>
              </label>
              <input
                className={`form-input ${errors.title ? "form-input-error" : ""}`}
                placeholder="Brief title for the issue"
                value={form.title}
                onChange={(e) => {
                  const value = e.target.value;
                  setForm({ ...form, title: value });
                  if (
                    errors.title &&
                    value.length >= 3 &&
                    value.length <= 100 &&
                    /[a-zA-Z]/.test(value)
                  ) {
                    setErrors({ ...errors, title: null });
                  }
                }}
                required
              />
              {errors.title && (
                <span className="form-error">{errors.title}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">
                Resource <span className="required">*</span>
              </label>
              <select
                className={`form-select ${errors.resourceId ? "form-input-error" : ""}`}
                value={form.resourceId}
                onChange={(e) => {
                  const value = e.target.value;
                  setForm({ ...form, resourceId: value });
                  if (errors.resourceId && value) {
                    setErrors({ ...errors, resourceId: null });
                  }
                }}
                required
              >
                <option value="">Select resource</option>
                {resources.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
              {errors.resourceId && (
                <span className="form-error">{errors.resourceId}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">
                Category <span className="required">*</span>
              </label>
              <select
                className={`form-select ${errors.category ? "form-input-error" : ""}`}
                value={form.category}
                onChange={(e) => {
                  const value = e.target.value;
                  setForm({ ...form, category: value });
                  if (errors.category && value) {
                    setErrors({ ...errors, category: null });
                  }
                }}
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
              {errors.category && (
                <span className="form-error">{errors.category}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">
                Description <span className="required">*</span>
              </label>
              <textarea
                className={`form-textarea ${errors.description ? "form-input-error" : ""}`}
                placeholder="Describe the issue in detail..."
                value={form.description}
                onChange={(e) => {
                  const value = e.target.value;
                  setForm({ ...form, description: value });
                  if (
                    errors.description &&
                    value.length >= 10 &&
                    value.length <= 1200 &&
                    /[a-zA-Z]/.test(value)
                  ) {
                    setErrors({ ...errors, description: null });
                  }
                }}
                required
              />
              {errors.description && (
                <span className="form-error">{errors.description}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Priority</label>
              <select
                className={`form-select ${errors.priority ? "form-input-error" : ""}`}
                value={form.priority}
                onChange={(e) => {
                  const value = e.target.value;
                  setForm({ ...form, priority: value });
                  if (errors.priority && value) {
                    setErrors({ ...errors, priority: null });
                  }
                }}
              >
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
                <option value="CRITICAL">CRITICAL</option>
              </select>
              {errors.priority && (
                <span className="form-error">{errors.priority}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">
                Email Address <span className="required">*</span>
              </label>
              <input
                className={`form-input ${errors.preferredContact ? "form-input-error" : ""}`}
                placeholder="Enter your email address"
                value={form.preferredContact}
                onChange={(e) => {
                  const value = e.target.value;
                  setForm({ ...form, preferredContact: value });
                  if (
                    errors.preferredContact &&
                    /^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(
                      value,
                    )
                  ) {
                    setErrors({ ...errors, preferredContact: null });
                  }
                }}
                required
              />
              {errors.preferredContact && (
                <span className="form-error">{errors.preferredContact}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">
                <ImageIcon size={16} style={{ marginRight: "8px" }} />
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
                    <img
                      key={idx}
                      src={img}
                      alt={`Preview ${idx + 1}`}
                      className="image-preview"
                    />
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
          <form
            className="tickets-form-card"
            onSubmit={updateTicket}
            noValidate
          >
            <div className="tickets-form-header">
              <h3 className="tickets-form-title">Edit Ticket</h3>
              <button
                type="button"
                className="tickets-form-close-btn"
                onClick={() => setShowEditForm(false)}
              >
                <X size={20} />
              </button>
            </div>

            {showGeneralError && (
              <div className="form-general-error">
                Please fill all required fields correctly
              </div>
            )}

            <div className="form-group">
              <label className="form-label">
                Title <span className="required">*</span>
              </label>
              <input
                className={`form-input ${errors.title ? "form-input-error" : ""}`}
                placeholder="Brief title for the issue"
                value={editForm.title}
                onChange={(e) => {
                  const value = e.target.value;
                  setEditForm({ ...editForm, title: value });
                  if (
                    errors.title &&
                    value.length >= 3 &&
                    value.length <= 100 &&
                    /[a-zA-Z]/.test(value)
                  ) {
                    setErrors({ ...errors, title: null });
                  }
                }}
                required
              />
              {errors.title && (
                <span className="form-error">{errors.title}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">
                Resource <span className="required">*</span>
              </label>
              <select
                className={`form-select ${errors.resourceId ? "form-input-error" : ""}`}
                value={editForm.resourceId}
                onChange={(e) => {
                  const value = e.target.value;
                  setEditForm({ ...editForm, resourceId: value });
                  if (errors.resourceId && value) {
                    setErrors({ ...errors, resourceId: null });
                  }
                }}
                required
              >
                <option value="">Select resource</option>
                {resources.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
              {errors.resourceId && (
                <span className="form-error">{errors.resourceId}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">
                Category <span className="required">*</span>
              </label>
              <select
                className={`form-select ${errors.category ? "form-input-error" : ""}`}
                value={editForm.category}
                onChange={(e) => {
                  const value = e.target.value;
                  setEditForm({ ...editForm, category: value });
                  if (errors.category && value) {
                    setErrors({ ...errors, category: null });
                  }
                }}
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
              {errors.category && (
                <span className="form-error">{errors.category}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">
                Description <span className="required">*</span>
              </label>
              <textarea
                className={`form-textarea ${errors.description ? "form-input-error" : ""}`}
                placeholder="Describe the issue in detail..."
                value={editForm.description}
                onChange={(e) => {
                  const value = e.target.value;
                  setEditForm({ ...editForm, description: value });
                  if (
                    errors.description &&
                    value.length >= 10 &&
                    value.length <= 1200 &&
                    /[a-zA-Z]/.test(value)
                  ) {
                    setErrors({ ...errors, description: null });
                  }
                }}
                required
              />
              {errors.description && (
                <span className="form-error">{errors.description}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Priority</label>
              <select
                className={`form-select ${errors.priority ? "form-input-error" : ""}`}
                value={editForm.priority}
                onChange={(e) => {
                  const value = e.target.value;
                  setEditForm({ ...editForm, priority: value });
                  if (errors.priority && value) {
                    setErrors({ ...errors, priority: null });
                  }
                }}
              >
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
                <option value="CRITICAL">CRITICAL</option>
              </select>
              {errors.priority && (
                <span className="form-error">{errors.priority}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">
                Email Address <span className="required">*</span>
              </label>
              <input
                className={`form-input ${errors.preferredContact ? "form-input-error" : ""}`}
                placeholder="Enter your email address"
                value={editForm.preferredContact}
                onChange={(e) => {
                  const value = e.target.value;
                  setEditForm({ ...editForm, preferredContact: value });
                  if (
                    errors.preferredContact &&
                    /^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(
                      value,
                    )
                  ) {
                    setErrors({ ...errors, preferredContact: null });
                  }
                }}
                required
              />
              {errors.preferredContact && (
                <span className="form-error">{errors.preferredContact}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">
                <ImageIcon size={16} style={{ marginRight: "8px" }} />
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
                    Promise.all(
                      files.map((file) => {
                        return new Promise((resolve) => {
                          const reader = new FileReader();
                          reader.onloadend = () => resolve(reader.result);
                          reader.readAsDataURL(file);
                        });
                      }),
                    ).then((imageDataArray) => {
                      setEditForm({
                        ...editForm,
                        imageAttachments: imageDataArray,
                      });
                    });
                  }
                }}
              />
              {editForm.imageAttachments.length > 0 && (
                <div className="image-previews">
                  {editForm.imageAttachments.map((img, idx) => (
                    <img
                      key={idx}
                      src={img}
                      alt={`Preview ${idx + 1}`}
                      className="image-preview"
                    />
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
          <div className="tickets-list-topbar">
            <h3 className="tickets-list-title">
              <FileText size={20} className="tickets-list-icon" />
              {user.role === "ADMIN" ? "All Tickets" : "My Tickets"}
            </h3>
            <div className="tickets-filter-controls">
              <div className="tickets-search-wrapper">
                <Search size={16} className="tickets-search-icon" />
                <input
                  type="text"
                  className="tickets-search-input"
                  placeholder="Search title, description, status, assigned..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="tickets-filter-group">
                <label
                  className="tickets-filter-label"
                  htmlFor="ticket-status-filter"
                >
                  Filter by status
                </label>
                <select
                  id="ticket-status-filter"
                  className="tickets-filter-select"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="ALL">All</option>
                  <option value="OPEN">Open</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="RESOLVED">Resolved</option>
                  <option value="CLOSED">Closed</option>
                  <option value="REJECTED">Rejected</option>
                </select>
              </div>
            </div>
          </div>

          {filteredTickets.length === 0 ? (
            <div className="tickets-empty">
              <AlertCircle size={48} className="tickets-empty-icon" />
              <p>No tickets found for selected filters</p>
            </div>
          ) : (
            <div className="tickets-list">
              {filteredTickets.map((t) => (
                <div
                  key={t.id}
                  className={`ticket-card ${
                    user.role === "USER"
                      ? t.status === "IN_PROGRESS" && t.assignedTo
                        ? "ticket-card-status-in-progress"
                        : t.status === "RESOLVED"
                          ? "ticket-card-status-resolved"
                          : t.status === "REJECTED"
                            ? "ticket-card-status-rejected"
                            : ""
                      : ""
                  }`}
                >
                  <div
                    className="ticket-header"
                    onClick={() => {
                      if (user.role === "ADMIN") {
                        openAdminTicketModal(t.id);
                      } else {
                        toggleTicketExpansion(t.id);
                      }
                    }}
                  >
                    <div className="ticket-header-left">
                      <div className="ticket-title-row">
                        <span className="ticket-title">{t.title}</span>
                        <span className="ticket-id-pill">#{t.id}</span>
                      </div>
                      <div className="ticket-header-meta-row">
                        <span className="ticket-header-meta-item">
                          {t.category || "General"}
                        </span>
                        <span className="ticket-header-meta-separator">•</span>
                        <span className="ticket-header-meta-item">
                          Submitted {formatCompactDate(t.createdAt)}
                        </span>
                        <span className="ticket-header-meta-separator">•</span>
                        <span
                          className={`ticket-header-assignee ${t.assignedTo ? "assigned" : "unassigned"}`}
                        >
                          {t.assignedTo
                            ? `Assigned to ${t.assignedTo.fullName}`
                            : "Unassigned"}
                        </span>
                      </div>
                      <div className="ticket-summary-row">
                        <span className="ticket-summary-chip">
                          Resource: {t.resource?.name || "Not specified"}
                        </span>
                        {user.role === "ADMIN" && (
                          <span className="ticket-summary-chip">
                            Student: {t.createdBy?.fullName || "Unknown"}
                          </span>
                        )}
                      </div>
                      <p className="ticket-preview-text">{t.description}</p>
                    </div>
                    <div className="ticket-header-right">
                      <div className="ticket-badge-group">
                        <span
                          className="ticket-status-badge"
                          style={{ backgroundColor: statusColors[t.status] }}
                        >
                          {t.status}
                        </span>
                        <span
                          className="ticket-priority-badge"
                          style={{
                            backgroundColor: priorityColors[t.priority],
                          }}
                        >
                          {t.priority}
                        </span>
                      </div>
                      <div className="ticket-header-tools">
                        {t.createdBy?.id === user.id && t.status === "OPEN" && (
                          <>
                            <Edit
                              size={18}
                              className="ticket-edit-icon"
                              onClick={(e) => {
                                e.stopPropagation();
                                openEditForm(t);
                              }}
                            />
                            <Trash2
                              size={18}
                              className="ticket-delete-icon"
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteTicket(t.id);
                              }}
                            />
                          </>
                        )}
                        <span className="ticket-expand-icon">
                          {expandedTickets[t.id] ? (
                            <ChevronUp size={20} />
                          ) : (
                            <ChevronDown size={20} />
                          )}
                        </span>
                      </div>
                    </div>
                  </div>

                  {expandedTickets[t.id] && (
                    <div className="ticket-details">
                      <p className="ticket-description">{t.description}</p>

                      {user.role === "ADMIN" && (
                        <div className="ticket-admin-panel">
                          <div className="ticket-admin-panel-title">
                            Student and Ticket Details
                          </div>
                          <div className="ticket-admin-grid">
                            <div className="ticket-admin-field">
                              <span className="ticket-admin-label">
                                Student Name
                              </span>
                              <span className="ticket-admin-value">
                                {t.createdBy?.fullName || "Unknown"}
                              </span>
                            </div>
                            <div className="ticket-admin-field">
                              <span className="ticket-admin-label">
                                Student Email
                              </span>
                              <span className="ticket-admin-value">
                                {t.createdBy?.email || "Not provided"}
                              </span>
                            </div>
                            <div className="ticket-admin-field">
                              <span className="ticket-admin-label">
                                Preferred Contact
                              </span>
                              <span className="ticket-admin-value">
                                {t.preferredContact || "Not provided"}
                              </span>
                            </div>
                            <div className="ticket-admin-field">
                              <span className="ticket-admin-label">
                                Resource
                              </span>
                              <span className="ticket-admin-value">
                                {t.resource?.name || "Not specified"}
                              </span>
                            </div>
                            <div className="ticket-admin-field">
                              <span className="ticket-admin-label">
                                Category
                              </span>
                              <span className="ticket-admin-value">
                                {t.category || "Not specified"}
                              </span>
                            </div>
                            <div className="ticket-admin-field">
                              <span className="ticket-admin-label">
                                Ticket ID
                              </span>
                              <span className="ticket-admin-value">
                                #{t.id}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="ticket-key-details">
                        <div className="ticket-info-chip">
                          <Clock size={16} className="ticket-info-icon" />
                          <div className="ticket-info-content">
                            <span className="ticket-info-label">Submitted</span>
                            <span className="ticket-info-value">
                              {formatSubmittedDate(t.createdAt)}
                            </span>
                          </div>
                        </div>
                        <div
                          className={`ticket-info-chip ${t.assignedTo ? "ticket-info-chip-assigned" : "ticket-info-chip-unassigned"}`}
                        >
                          <User size={16} className="ticket-info-icon" />
                          <div className="ticket-info-content">
                            <span className="ticket-info-label">
                              Assigned Technician
                            </span>
                            <span className="ticket-info-value">
                              {t.assignedTo?.fullName || "Not assigned yet"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {t.resolutionNotes && (
                        <div className="ticket-resolution">
                          <strong>Resolution Notes:</strong> {t.resolutionNotes}
                        </div>
                      )}

                      {(t.imageAttachment1 ||
                        t.imageAttachment2 ||
                        t.imageAttachment3) && (
                        <div className="ticket-attachments">
                          <h4>Attachments</h4>
                          <div className="ticket-attachments-grid">
                            {t.imageAttachment1 && (
                              <img
                                src={t.imageAttachment1}
                                alt="Attachment 1"
                                className="ticket-attachment-img"
                              />
                            )}
                            {t.imageAttachment2 && (
                              <img
                                src={t.imageAttachment2}
                                alt="Attachment 2"
                                className="ticket-attachment-img"
                              />
                            )}
                            {t.imageAttachment3 && (
                              <img
                                src={t.imageAttachment3}
                                alt="Attachment 3"
                                className="ticket-attachment-img"
                              />
                            )}
                          </div>
                        </div>
                      )}

                      <div className="ticket-actions">
                        {user.role === "TECHNICIAN" && !t.assignedTo && (
                          <button
                            className="ticket-action-btn assign"
                            onClick={() => assignSelf(t.id)}
                          >
                            <User size={16} />
                            Assign to me
                          </button>
                        )}
                        {user.role === "ADMIN" && (
                          <div className="ticket-action-dropdown">
                            <select
                              className="ticket-action-select"
                              value={selectedActions[t.id] || ""}
                              onChange={(e) => {
                                const action = e.target.value;
                                setSelectedActions((prev) => ({
                                  ...prev,
                                  [t.id]: action,
                                }));
                              }}
                              onClick={(e) => e.stopPropagation()}
                            >
                              <option value="">Select Action</option>
                              <option value="IN_PROGRESS">In Progress</option>
                              <option value="RESOLVED">Resolve</option>
                              <option value="CLOSED">Close</option>
                              <option value="REJECTED">Reject</option>
                            </select>
                            {selectedActions[t.id] === "IN_PROGRESS" && (
                              <>
                                <select
                                  className="ticket-action-select"
                                  value={selectedTechnicians[t.id] || ""}
                                  onChange={(e) => {
                                    setSelectedTechnicians((prev) => ({
                                      ...prev,
                                      [t.id]: e.target.value,
                                    }));
                                  }}
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <option value="">Select Technician</option>
                                  {technicians.map((tech) => (
                                    <option key={tech.id} value={tech.id}>
                                      {tech.fullName}
                                    </option>
                                  ))}
                                </select>
                                <input
                                  className="ticket-rejection-input"
                                  placeholder="Resolution notes (optional)"
                                  value={resolutionNotes[t.id] || ""}
                                  onChange={(e) =>
                                    setResolutionNotes((prev) => ({
                                      ...prev,
                                      [t.id]: e.target.value,
                                    }))
                                  }
                                  onClick={(e) => e.stopPropagation()}
                                />
                                <button
                                  className="ticket-action-btn submit-reject"
                                  onClick={() => {
                                    if (selectedTechnicians[t.id]) {
                                      assignTechnician(
                                        t.id,
                                        selectedTechnicians[t.id],
                                        resolutionNotes[t.id],
                                      );
                                      setSelectedActions((prev) => ({
                                        ...prev,
                                        [t.id]: "",
                                      }));
                                      setSelectedTechnicians((prev) => ({
                                        ...prev,
                                        [t.id]: "",
                                      }));
                                      setResolutionNotes((prev) => ({
                                        ...prev,
                                        [t.id]: "",
                                      }));
                                    } else {
                                      alert("Please select a technician");
                                    }
                                  }}
                                >
                                  {/* <X size={16} /> */}
                                  Submit
                                </button>
                              </>
                            )}
                            {selectedActions[t.id] === "RESOLVED" && (
                              <button
                                className="ticket-action-btn submit-reject"
                                onClick={() => {
                                  updateStatus(t.id, "RESOLVED");
                                  setSelectedActions((prev) => ({
                                    ...prev,
                                    [t.id]: "",
                                  }));
                                }}
                              >
                                {/* <X size={16} /> */}
                                Submit
                              </button>
                            )}
                            {selectedActions[t.id] === "CLOSED" && (
                              <button
                                className="ticket-action-btn submit-reject"
                                onClick={() => {
                                  updateStatus(t.id, "CLOSED");
                                  setSelectedActions((prev) => ({
                                    ...prev,
                                    [t.id]: "",
                                  }));
                                }}
                              >
                                {/* <X size={16} /> */}
                                Submit
                              </button>
                            )}
                            {selectedActions[t.id] === "REJECTED" && (
                              <>
                                <input
                                  className="ticket-rejection-input"
                                  placeholder="Rejection reason (required)"
                                  value={rejectionReason}
                                  onChange={(e) =>
                                    setRejectionReason(e.target.value)
                                  }
                                  onClick={(e) => e.stopPropagation()}
                                />
                                <button
                                  className="ticket-action-btn submit-reject"
                                  onClick={() => {
                                    if (rejectionReason.trim()) {
                                      updateStatus(t.id, "REJECTED");
                                      setSelectedActions((prev) => ({
                                        ...prev,
                                        [t.id]: "",
                                      }));
                                      setRejectionReason("");
                                    } else {
                                      alert("Please enter a rejection reason");
                                    }
                                  }}
                                >
                                  {/* <X size={16} /> */}
                                  Submit
                                </button>
                              </>
                            )}
                          </div>
                        )}
                        {user.role === "TECHNICIAN" && t.assignedTo && (
                          <>
                            <button
                              className="ticket-action-btn progress"
                              onClick={() => updateStatus(t.id, "IN_PROGRESS")}
                            >
                              In Progress
                            </button>
                            <button
                              className="ticket-action-btn resolve"
                              onClick={() => updateStatus(t.id, "RESOLVED")}
                            >
                              <Check size={16} />
                              Resolve
                            </button>
                            <button
                              className="ticket-action-btn close"
                              onClick={() => updateStatus(t.id, "CLOSED")}
                            >
                              Close
                            </button>
                          </>
                        )}
                      </div>

                      <div className="ticket-comments">
                        <h4>
                          <MessageSquare
                            size={16}
                            style={{ marginRight: "8px" }}
                          />
                          Comments
                        </h4>
                        <div className="ticket-comment-input">
                          <input
                            className="ticket-comment-field"
                            placeholder="Add a comment..."
                            value={newComments[t.id] || ""}
                            onChange={(e) =>
                              setNewComments((prev) => ({
                                ...prev,
                                [t.id]: e.target.value,
                              }))
                            }
                            onClick={(e) => e.stopPropagation()}
                          />
                          <button
                            className="ticket-comment-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              addComment(t.id);
                            }}
                          >
                            Add
                          </button>
                        </div>
                        <div className="ticket-comments-list">
                          {comments[t.id]?.map((c) => (
                            <div key={c.id} className="ticket-comment">
                              <div className="ticket-comment-header">
                                <User
                                  size={16}
                                  className="ticket-comment-icon"
                                />
                                <span className="ticket-comment-author">
                                  {c.author?.role === "ADMIN"
                                    ? "Admin"
                                    : c.author?.fullName}
                                </span>
                              </div>
                              <p className="ticket-comment-content">
                                {c.content}
                              </p>
                              {(c.author?.id === user.id ||
                                user.role === "ADMIN") && (
                                <div className="ticket-comment-actions">
                                  {c.author?.id === user.id && (
                                    <>
                                      <button
                                        className="ticket-comment-action-btn"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          updateComment(
                                            t.id,
                                            c.id,
                                            prompt("Edit comment:", c.content),
                                          );
                                        }}
                                      >
                                        Edit
                                      </button>
                                      <button
                                        className="ticket-comment-action-btn delete"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          deleteComment(t.id, c.id);
                                        }}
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

      {user.role === "ADMIN" && selectedAdminTicket && (
        <div className="ticket-modal-overlay" onClick={closeAdminTicketModal}>
          <div
            className="ticket-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ticket-modal-header">
              <div>
                <h3 className="ticket-modal-title">
                  {selectedAdminTicket.title}
                </h3>
                <p className="ticket-modal-subtitle">
                  Ticket #{selectedAdminTicket.id}
                </p>
              </div>
              <button
                type="button"
                className="ticket-modal-close"
                onClick={closeAdminTicketModal}
                aria-label="Close ticket details"
              >
                <X size={18} />
              </button>
            </div>
            <div className="ticket-modal-body">
              {renderTicketDetails(selectedAdminTicket)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
