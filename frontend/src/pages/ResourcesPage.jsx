import React, { useContext, useEffect, useState } from "react";
import { AppContext } from "../App";
import { api } from "../api";
import { Link } from "react-router-dom";

export default function ResourcesPage() {
  const { user } = useContext(AppContext);
  const [resources, setResources] = useState([]);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    load();
  }, []);
  
  const load = async () =>
    setResources(await api("/resources"));

  const filtered = resources.filter(
    (r) =>
      !filter ||
      [r.name, r.type, r.location, r.status]
        .join(" ")
        .toLowerCase()
        .includes(filter.toLowerCase()),
  );
  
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

  return (
    <div style={{ background: "linear-gradient(135deg, #f8fafc 0%, #e0f2fe 100%)", minHeight: "100vh", padding: "2rem 0" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 2rem" }}>
        <div style={{ textAlign: "center", marginBottom: "3rem" }}>
          <div style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: "60px",
            height: "60px",
            background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
            borderRadius: "16px",
            marginBottom: "1.5rem",
            boxShadow: "0 10px 25px rgba(5, 150, 105, 0.2)"
          }}>
            <span style={{ fontSize: "1.5rem", color: "white" }}>📚</span>
          </div>
          <h1 style={{ 
            margin: 0, 
            color: "#1f2937", 
            fontSize: "2.5rem", 
            fontWeight: "800",
            background: "linear-gradient(135deg, #1f2937 0%, #059669 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text"
          }}>Resources Catalogue</h1>
          <p style={{ 
            margin: "0.75rem auto 0 auto", 
            color: "#64748b", 
            fontSize: "1.1rem", 
            maxWidth: "600px",
            lineHeight: "1.6",
            textAlign: "center"
          }}>Discover and book the perfect resources for your academic needs. From study rooms to labs, find everything you need in one place.</p>
        </div>
      
      <div style={{ marginBottom: "2rem" }}>
        <div style={{ position: "relative", maxWidth: "500px", margin: "0 auto" }}>
          <div style={{
            position: "absolute",
            left: "1rem",
            top: "50%",
            transform: "translateY(-50%)",
            color: "#94a3b8",
            fontSize: "1.2rem"
          }}>
            🔍
          </div>
          <input
            placeholder="Search resources by name, type, or location..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            style={{
              width: "100%",
              padding: "1rem 1rem 1rem 3.5rem",
              border: "2px solid #e2e8f0",
              borderRadius: "16px",
              fontSize: "1rem",
              background: "white",
              boxShadow: "0 4px 6px rgba(0, 0, 0, 0.05)",
              transition: "all 0.3s ease",
              outline: "none"
            }}
            onFocus={(e) => {
              e.target.style.borderColor = "#059669";
              e.target.style.boxShadow = "0 0 0 3px rgba(5, 150, 105, 0.1), 0 4px 6px rgba(0, 0, 0, 0.1)";
            }}
            onBlur={(e) => {
              e.target.style.borderColor = "#e2e8f0";
              e.target.style.boxShadow = "0 4px 6px rgba(0, 0, 0, 0.05)";
            }}
          />
        </div>
      </div>
      
      <div className="grid" style={{ marginBottom: "2rem" }}>
        {filtered.map((r) => (
          <div 
            className="card" 
            key={r.id} 
            style={{
              background: "white",
              borderRadius: "20px",
              padding: "2rem",
              boxShadow: "0 10px 40px rgba(15, 23, 42, 0.08)",
              transition: "all 0.3s ease",
              border: "1px solid #f1f5f9",
              position: "relative",
              overflow: "hidden",
              cursor: "pointer"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-8px)";
              e.currentTarget.style.boxShadow = "0 20px 60px rgba(15, 23, 42, 0.15)";
              e.currentTarget.style.borderColor = "#059669";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 10px 40px rgba(15, 23, 42, 0.08)";
              e.currentTarget.style.borderColor = "#f1f5f9";
            }}
          >
            <div style={{
              position: "absolute",
              top: "0",
              right: "0",
              width: "100px",
              height: "100px",
              background: "linear-gradient(135deg, transparent 0%, rgba(5, 150, 105, 0.05) 100%)",
              borderRadius: "0 20px 0 100px"
            }} />
            
            <div style={{ marginBottom: "1.5rem", position: "relative", zIndex: "1" }}>
              <h3 style={{ 
                margin: "0 0 0.5rem 0", 
                color: "#1f2937", 
                fontSize: "1.25rem", 
                fontWeight: "700",
                lineHeight: "1.3"
              }}>{r.name}</h3>
              <span style={{
                display: "inline-block",
                padding: "0.4rem 0.8rem",
                borderRadius: "20px",
                fontSize: "0.7rem",
                fontWeight: "700",
                textTransform: "uppercase",
                letterSpacing: "0.3px",
                whiteSpace: "nowrap",
                background: r.status === "ACTIVE" 
                  ? "linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)" 
                  : "linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)",
                color: r.status === "ACTIVE" ? "#065f46" : "#991b1b",
                boxShadow: r.status === "ACTIVE" 
                  ? "0 2px 8px rgba(5, 150, 105, 0.2)" 
                  : "0 2px 8px rgba(220, 38, 38, 0.2)"
              }}>
                {r.status === "OUT_OF_SERVICE" ? "OUT OF SERVICE" : r.status}
              </span>
            </div>
            
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginBottom: "1.5rem" }}>
              <div style={{ 
                display: "flex", 
                alignItems: "center", 
                gap: "0.75rem",
                padding: "0.75rem",
                background: "#f8fafc",
                borderRadius: "12px"
              }}>
                <span style={{ fontSize: "1.2rem" }}>🏷️</span>
                <div>
                  <div style={{ fontSize: "0.8rem", color: "#94a3b8", fontWeight: "500" }}>Type</div>
                  <div style={{ fontSize: "0.95rem", color: "#374151", fontWeight: "600" }}>{r.type}</div>
                </div>
              </div>
              
              <div style={{ 
                display: "flex", 
                alignItems: "center", 
                gap: "0.75rem",
                padding: "0.75rem",
                background: "#f8fafc",
                borderRadius: "12px"
              }}>
                <span style={{ fontSize: "1.2rem" }}>👥</span>
                <div>
                  <div style={{ fontSize: "0.8rem", color: "#94a3b8", fontWeight: "500" }}>Capacity</div>
                  <div style={{ fontSize: "0.95rem", color: "#374151", fontWeight: "600" }}>{r.capacity} people</div>
                </div>
              </div>
              
              <div style={{ 
                display: "flex", 
                alignItems: "center", 
                gap: "0.75rem",
                padding: "0.75rem",
                background: "#f8fafc",
                borderRadius: "12px"
              }}>
                <span style={{ fontSize: "1.2rem" }}>📍</span>
                <div>
                  <div style={{ fontSize: "0.8rem", color: "#94a3b8", fontWeight: "500" }}>Location</div>
                  <div style={{ fontSize: "0.95rem", color: "#374151", fontWeight: "600" }}>{r.location}</div>
                </div>
              </div>
              
              <div style={{ 
                padding: "1rem",
                background: "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)",
                borderRadius: "12px",
                border: "1px solid #bbf7d0"
              }}>
                <div style={{ 
                  display: "flex", 
                  alignItems: "center", 
                  gap: "0.5rem",
                  marginBottom: "0.5rem"
                }}>
                  <span style={{ fontSize: "1.2rem" }}>⏰</span>
                  <div style={{ fontSize: "0.8rem", color: "#166534", fontWeight: "600" }}>Availability</div>
                </div>
                <div style={{ color: "#166534", fontSize: "0.9rem" }}>
                  {formatAvailability(r.availabilityWindow)}
                </div>
              </div>
            </div>
            
            {r.status === 'ACTIVE' && (
              <Link 
                to="/bookings" 
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: "0.5rem",
                  marginTop: 'auto',
                  textDecoration: 'none',
                  background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                  color: 'white',
                  padding: '1rem 1.5rem',
                  borderRadius: '12px',
                  fontSize: '1rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  width: '100%',
                  textAlign: 'center',
                  whiteSpace: 'nowrap',
                  boxShadow: '0 4px 15px rgba(5, 150, 105, 0.3)',
                  position: 'relative',
                  overflow: 'hidden'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 8px 25px rgba(5, 150, 105, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 15px rgba(5, 150, 105, 0.3)';
                }}
              >
                Book This Resource
              </Link>
            )}
          </div>
        ))}
      </div>
      
      {filtered.length === 0 && (
        <div style={{ 
          textAlign: 'center', 
          padding: '4rem 2rem', 
          background: 'white',
          borderRadius: '20px',
          border: '1px solid #f1f5f9',
          boxShadow: '0 10px 40px rgba(15, 23, 42, 0.08)'
        }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '80px',
            height: '80px',
            background: 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)',
            borderRadius: '50%',
            marginBottom: '1.5rem'
          }}>
            <span style={{ fontSize: '2rem' }}>🔍</span>
          </div>
          <h3 style={{ 
            margin: '0 0 0.75rem 0', 
            color: '#374151', 
            fontSize: '1.5rem',
            fontWeight: '700'
          }}>No Resources Found</h3>
          <p style={{ 
            margin: 0, 
            color: '#64748b', 
            fontSize: '1rem',
            lineHeight: '1.6',
            maxWidth: '400px',
            margin: '0 auto'
          }}>We couldn't find any resources matching your search. Try adjusting your filters or browse all available resources.</p>
        </div>
      )}
      </div>
    </div>
  );
}
