import React, { useContext, useEffect, useState } from "react";
import { AppContext } from "../App";
import { api } from "../api";

export default function AdminResourcesPage() {
  const { user } = useContext(AppContext);
  const [resources, setResources] = useState([]);
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");
  const [editingResource, setEditingResource] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({
    name: "",
    type: "",
    startTime: "",
    endTime: ""
  });
  const [form, setForm] = useState({
    name: "",
    type: "",
    capacity: 1,
    location: "",
    startTime: "",
    endTime: "",
    status: "ACTIVE",
  });

  useEffect(() => {
    load();
  }, []);
  
  const load = async () =>
    setResources(await api("/resources"));

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    try {
      // Combine start and end times into availability window
      const availabilityWindow = form.startTime && form.endTime 
        ? `${form.startTime} - ${form.endTime}`
        : "";
      
      const payload = {
        ...form,
        availabilityWindow,
        capacity: Number(form.capacity),
      };
      
      if (editingResource) {
        if (!confirm("Are you sure you want to update this resource?")) {
          return;
        }
        await api(
          `/resources/${editingResource.id}`,
          { method: "PUT", body: JSON.stringify(payload) }
        );
        setEditingResource(null);
      } else {
        await api(
          "/resources",
          { method: "POST", body: JSON.stringify(payload) }
        );
      }
      
      resetForm();
      setShowForm(false);
      await load();
    } catch (err) {
      setError(err.message || "Failed to save resource");
    }
  };
  
  const resetForm = () => {
    const now = new Date();
    const localDateTime = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    
    setForm({
      name: "",
      type: "",
      capacity: 1,
      location: "",
      startTime: localDateTime,
      endTime: "",
      status: "ACTIVE",
    });
    setEditingResource(null);
    setFieldErrors({
      name: "",
      type: "",
      startTime: "",
      endTime: ""
    });
  };
  
  const validateName = (value) => {
    const hasInvalidChars = /[^a-zA-Z0-9\s]/.test(value);
    setFieldErrors(prev => ({
      ...prev,
      name: hasInvalidChars ? "Invalid characters detected. Only letters, numbers, and spaces allowed." : ""
    }));
  };
  
  const validateType = (value) => {
    const hasInvalidChars = /[^a-zA-Z0-9\s]/.test(value);
    setFieldErrors(prev => ({
      ...prev,
      type: hasInvalidChars ? "Invalid characters detected. Only letters, numbers, and spaces allowed." : ""
    }));
  };
  
  const validateDateTime = (startTime, endTime) => {
    const now = new Date();
    const start = new Date(startTime);
    const end = new Date(endTime);
    
    setFieldErrors(prev => ({
      ...prev,
      startTime: start < now ? "Start time cannot be in the past." : "",
      endTime: endTime && start >= end ? "End time must be after start time." : ""
    }));
  };
  
  const formatAvailability = (availabilityWindow) => {
    if (!availabilityWindow) return "Not specified";
    
    const [startTime, endTime] = availabilityWindow.split(' - ');
    if (!startTime || !endTime) return availabilityWindow;
    
    try {
      const start = new Date(startTime);
      const end = new Date(endTime);
      const now = new Date();
      
      const formatDate = (date) => {
        return date.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        });
      };
      
      const formatTime = (date) => {
        return date.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true
        });
      };
      
      const getDuration = (start, end) => {
        const diffMs = end - start;
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
        
        if (diffHours === 0) return `${diffMinutes} min`;
        if (diffHours === 1 && diffMinutes === 0) return "1 hour";
        if (diffHours === 1) return `1 hour ${diffMinutes} min`;
        if (diffMinutes === 0) return `${diffHours} hours`;
        return `${diffHours}h ${diffMinutes}m`;
      };
      
      const isToday = (date) => {
        const today = new Date();
        return date.toDateString() === today.toDateString();
      };
      
      const isPast = (date) => date < now;
      const isFuture = (date) => date > now;
      
      let dateText = "";
      if (formatDate(start) === formatDate(end)) {
        dateText = formatDate(start);
      } else {
        dateText = `${formatDate(start)} - ${formatDate(end)}`;
      }
      
      const timeText = `${formatTime(start)} - ${formatTime(end)}`;
      const duration = getDuration(start, end);
      
      let statusIcon = "";
      if (isPast(end)) {
        statusIcon = " (Ended)";
      } else if (isFuture(start)) {
        statusIcon = " (Upcoming)";
      } else {
        statusIcon = " (Active)";
      }
      
      return (
        <div>
          <div style={{ fontWeight: "600", color: "#374151", marginBottom: "2px" }}>
            {dateText} {statusIcon}
          </div>
          <div style={{ color: "#6b7280", fontSize: "0.85rem" }}>
            {timeText} · {duration}
          </div>
        </div>
      );
    } catch (error) {
      return availabilityWindow;
    }
  };
  
  const editResource = (resource) => {
    setEditingResource(resource);
    const startTime = resource.availabilityWindow?.split(' - ')[0] || "";
    const endTime = resource.availabilityWindow?.split(' - ')[1] || "";
    
    setForm({
      name: resource.name,
      type: resource.type,
      capacity: resource.capacity,
      location: resource.location,
      startTime,
      endTime,
      status: resource.status,
    });
    setFieldErrors({
      name: "",
      type: "",
      startTime: "",
      endTime: ""
    });
    setShowForm(true);
  };
  
  const cancelEdit = () => {
    resetForm();
    setShowForm(false);
  };

  const deleteResource = async (id) => {
    if (!confirm("Are you sure you want to delete this resource?")) return;
    try {
      await api(`/resources/${id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError(err.message || "Failed to delete resource");
    }
  };

  const filtered = resources.filter(
    (r) =>
      !filter ||
      [r.name, r.type, r.location, r.status]
        .join(" ")
        .toLowerCase()
        .includes(filter.toLowerCase()),
  );

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
        <h1 style={{ margin: 0, color: "#1f2937", fontSize: "2rem", fontWeight: "700" }}>Resource Management</h1>
        <button
          onClick={() => setShowForm(true)}
          style={{
            background: "#059669",
            color: "white",
            border: "none",
            padding: "0.75rem 1.5rem",
            borderRadius: "12px",
            fontSize: "1rem",
            fontWeight: "600",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            transition: "background 0.2s"
          }}
        >
          + Add New Resource
        </button>
      </div>
      
      <div style={{ marginBottom: "1.5rem" }}>
        <input
          placeholder="Filter by name, type, location..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          style={{
            width: "100%",
            padding: "0.875rem 1rem",
            border: "1px solid #e5e7eb",
            borderRadius: "12px",
            fontSize: "1rem",
            background: "#f9fafb",
            transition: "border-color 0.2s, box-shadow 0.2s"
          }}
        />
      </div>
      
      <div className="grid" style={{ marginBottom: "2rem" }}>
        {filtered.map((r) => (
          <div className="card" key={r.id} style={{
            background: "white",
            borderRadius: "16px",
            padding: "1.5rem",
            boxShadow: "0 4px 24px rgba(15, 23, 42, 0.08)",
            transition: "transform 0.2s, box-shadow 0.2s",
            border: "1px solid #e5e7eb"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "1rem" }}>
              <h3 style={{ margin: 0, color: "#1f2937", fontSize: "1.25rem", fontWeight: "600" }}>{r.name}</h3>
              <span style={{
                padding: "0.25rem 0.75rem",
                borderRadius: "20px",
                fontSize: "0.75rem",
                fontWeight: "600",
                background: r.status === "ACTIVE" ? "#d1fae5" : "#fee2e2",
                color: r.status === "ACTIVE" ? "#065f46" : "#991b1b"
              }}>
                {r.status}
              </span>
            </div>
            
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginBottom: "1rem" }}>
              <p style={{ margin: 0, color: "#6b7280", fontSize: "0.9rem" }}>
                <span style={{ fontWeight: "600", color: "#374151" }}>Type:</span> {r.type}
              </p>
              <p style={{ margin: 0, color: "#6b7280", fontSize: "0.9rem" }}>
                <span style={{ fontWeight: "600", color: "#374151" }}>Capacity:</span> {r.capacity} people
              </p>
              <p style={{ margin: 0, color: "#6b7280", fontSize: "0.9rem" }}>
                <span style={{ fontWeight: "600", color: "#374151" }}>Location:</span> {r.location}
              </p>
              <p style={{ margin: 0, color: "#6b7280", fontSize: "0.9rem" }}>
                <span style={{ fontWeight: "600", color: "#374151" }}>Available:</span> {formatAvailability(r.availabilityWindow)}
              </p>
            </div>
            
            <div className="row gap" style={{ marginTop: "auto" }}>
              <button 
                onClick={() => editResource(r)}
                style={{
                  background: "#3b82f6",
                  color: "white",
                  border: "none",
                  padding: "0.5rem 1rem",
                  borderRadius: "8px",
                  fontSize: "0.875rem",
                  fontWeight: "500",
                  cursor: "pointer",
                  transition: "background 0.2s"
                }}
              >
                Edit
              </button>
              <button 
                onClick={() => deleteResource(r.id)}
                style={{
                  backgroundColor: "#dc3545",
                  color: "white",
                  border: "none",
                  padding: "0.5rem 1rem",
                  borderRadius: "8px",
                  fontSize: "0.875rem",
                  fontWeight: "500",
                  cursor: "pointer",
                  transition: "background 0.2s"
                }}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
      
      {showForm && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: "rgba(0, 0, 0, 0.5)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1000
        }} onClick={cancelEdit}>
          <div style={{
            background: "white",
            borderRadius: "20px",
            padding: "2rem",
            width: "90%",
            maxWidth: "600px",
            maxHeight: "90vh",
            overflowY: "auto",
            boxShadow: "0 25px 50px rgba(0, 0, 0, 0.15)"
          }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
              <h2 style={{ margin: 0, color: "#1f2937", fontSize: "1.5rem", fontWeight: "600" }}>
                {editingResource ? "Edit Resource" : "Add New Resource"}
              </h2>
              <button
                onClick={cancelEdit}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "1.5rem",
                  cursor: "pointer",
                  color: "#6b7280",
                  padding: "0.5rem"
                }}
              >
                ×
              </button>
            </div>
            
            <form onSubmit={submit}>
              <div className="grid two" style={{ gap: "1rem" }}>
                <div>
                  <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600", color: "#374151", fontSize: "0.9rem" }}>Name</label>
                  <input
                    placeholder="e.g., Lecture Hall F1304"
                    value={form.name}
                    onChange={(e) => {
                      const value = e.target.value;
                      setForm({ ...form, name: value });
                      validateName(value);
                    }}
                    required
                    style={{
                      width: "100%",
                      padding: "0.75rem",
                      border: "1px solid #e5e7eb",
                      borderRadius: "10px",
                      fontSize: "1rem",
                      background: "#f9fafb",
                      transition: "border-color 0.2s"
                    }}
                  />
                  {fieldErrors.name && (
                    <div style={{
                      color: "#dc2626",
                      fontSize: "0.8rem",
                      marginTop: "0.25rem",
                      fontWeight: "500"
                    }}>
                      {fieldErrors.name}
                    </div>
                  )}
                </div>
                
                <div>
                  <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600", color: "#374151", fontSize: "0.9rem" }}>Type</label>
                  <input
                    placeholder="e.g., Classroom Lab204"
                    value={form.type}
                    onChange={(e) => {
                      const value = e.target.value;
                      setForm({ ...form, type: value });
                      validateType(value);
                    }}
                    required
                    style={{
                      width: "100%",
                      padding: "0.75rem",
                      border: "1px solid #e5e7eb",
                      borderRadius: "10px",
                      fontSize: "1rem",
                      background: "#f9fafb",
                      transition: "border-color 0.2s"
                    }}
                  />
                  {fieldErrors.type && (
                    <div style={{
                      color: "#dc2626",
                      fontSize: "0.8rem",
                      marginTop: "0.25rem",
                      fontWeight: "500"
                    }}>
                      {fieldErrors.type}
                    </div>
                  )}
                </div>
                
                <div>
                  <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600", color: "#374151", fontSize: "0.9rem" }}>Capacity</label>
                  <input
                    type="number"
                    min="1"
                    placeholder="Enter capacity"
                    value={form.capacity}
                    onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                    required
                    style={{
                      width: "100%",
                      padding: "0.75rem",
                      border: "1px solid #e5e7eb",
                      borderRadius: "10px",
                      fontSize: "1rem",
                      background: "#f9fafb",
                      transition: "border-color 0.2s"
                    }}
                  />
                </div>
                
                <div>
                  <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600", color: "#374151", fontSize: "0.9rem" }}>Location</label>
                  <input
                    placeholder="Enter location"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    required
                    style={{
                      width: "100%",
                      padding: "0.75rem",
                      border: "1px solid #e5e7eb",
                      borderRadius: "10px",
                      fontSize: "1rem",
                      background: "#f9fafb",
                      transition: "border-color 0.2s"
                    }}
                  />
                </div>
                
                <div>
                  <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600", color: "#374151", fontSize: "0.9rem" }}>Start Time</label>
                  <input
                    type="datetime-local"
                    value={form.startTime}
                    min={new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)}
                    onChange={(e) => {
                      const value = e.target.value;
                      setForm({ ...form, startTime: value });
                      validateDateTime(value, form.endTime);
                    }}
                    required
                    style={{
                      width: "100%",
                      padding: "0.75rem",
                      border: "1px solid #e5e7eb",
                      borderRadius: "10px",
                      fontSize: "1rem",
                      background: "#f9fafb",
                      transition: "border-color 0.2s"
                    }}
                  />
                  {fieldErrors.startTime && (
                    <div style={{
                      color: "#dc2626",
                      fontSize: "0.8rem",
                      marginTop: "0.25rem",
                      fontWeight: "500"
                    }}>
                      {fieldErrors.startTime}
                    </div>
                  )}
                </div>
                
                <div>
                  <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600", color: "#374151", fontSize: "0.9rem" }}>End Time</label>
                  <input
                    type="datetime-local"
                    value={form.endTime}
                    min={form.startTime || new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)}
                    onChange={(e) => {
                      const value = e.target.value;
                      setForm({ ...form, endTime: value });
                      validateDateTime(form.startTime, value);
                    }}
                    required
                    style={{
                      width: "100%",
                      padding: "0.75rem",
                      border: "1px solid #e5e7eb",
                      borderRadius: "10px",
                      fontSize: "1rem",
                      background: "#f9fafb",
                      transition: "border-color 0.2s"
                    }}
                  />
                  {fieldErrors.endTime && (
                    <div style={{
                      color: "#dc2626",
                      fontSize: "0.8rem",
                      marginTop: "0.25rem",
                      fontWeight: "500"
                    }}>
                      {fieldErrors.endTime}
                    </div>
                  )}
                </div>
                
                {editingResource && (
                  <div style={{ gridColumn: "1 / -1" }}>
                    <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600", color: "#374151", fontSize: "0.9rem" }}>Status</label>
                    <select
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}
                      required
                      style={{
                        width: "100%",
                        padding: "0.75rem",
                        border: "1px solid #e5e7eb",
                        borderRadius: "10px",
                        fontSize: "1rem",
                        background: "#f9fafb",
                        transition: "border-color 0.2s"
                      }}
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="OUT_OF_SERVICE">OUT OF SERVICE</option>
                    </select>
                  </div>
                )}
              </div>
              
              <div className="row gap" style={{ marginTop: "1.5rem", justifyContent: "flex-end" }}>
                <button
                  type="button"
                  onClick={cancelEdit}
                  style={{
                    background: "#6b7280",
                    color: "white",
                    border: "none",
                    padding: "0.75rem 1.5rem",
                    borderRadius: "10px",
                    fontSize: "1rem",
                    fontWeight: "600",
                    cursor: "pointer",
                    transition: "background 0.2s"
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    background: "#059669",
                    color: "white",
                    border: "none",
                    padding: "0.75rem 1.5rem",
                    borderRadius: "10px",
                    fontSize: "1rem",
                    fontWeight: "600",
                    cursor: "pointer",
                    transition: "background 0.2s"
                  }}
                >
                  {editingResource ? "Done" : "Add Resource"}
                </button>
              </div>
              
              {error && (
                <div style={{
                  marginTop: "1rem",
                  padding: "0.75rem",
                  backgroundColor: "#fee2e2",
                  color: "#991b1b",
                  borderRadius: "8px",
                  fontSize: "0.9rem",
                  textAlign: "center"
                }}>
                  {error}
                </div>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
