import React, { useContext } from 'react';
import { AppContext } from '../App';
import { Link } from 'react-router-dom';

export default function DashboardPage() {
  const { user } = useContext(AppContext);
  
  return (
    <div style={{
      background: "linear-gradient(135deg, #f8fafc 0%, #e0f2fe 100%)",
      minHeight: "100vh",
      padding: "2rem 0"
    }}>
      <div style={{ maxWidth: "1400px", margin: "0 auto", padding: "0 2rem" }}>
        {/* Header Section */}
        <div style={{ marginBottom: "3rem" }}>
          <h1 style={{
            margin: 0,
            color: "#1f2937",
            fontSize: "2.5rem",
            fontWeight: "800",
            marginBottom: "0.5rem"
          }}>Welcome back, {user.fullName || user.email.split('@')[0]}!</h1>
          <p style={{
            margin: 0,
            color: "#64748b",
            fontSize: "1.1rem",
            lineHeight: "1.6"
          }}>Here's what's happening with your campus resources today.</p>
        </div>

        {/* Main Grid Layout */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 2fr",
          gap: "2rem",
          marginBottom: "2rem"
        }}>
          {/* Profile Card */}
          <div style={{
            background: "white",
            borderRadius: "20px",
            padding: "2rem",
            boxShadow: "0 10px 40px rgba(15, 23, 42, 0.08)",
            border: "1px solid #f1f5f9",
            position: "relative",
            overflow: "hidden"
          }}>
            <div style={{
              position: "absolute",
              top: "0",
              right: "0",
              width: "120px",
              height: "120px",
              background: "linear-gradient(135deg, transparent 0%, rgba(5, 150, 105, 0.05) 100%)",
              borderRadius: "0 20px 0 120px"
            }} />
            
            <div style={{ position: "relative", zIndex: "1" }}>
              {/* Profile Picture */}
              <div style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "80px",
                height: "80px",
                background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
                borderRadius: "50%",
                marginBottom: "1.5rem",
                boxShadow: "0 8px 25px rgba(5, 150, 105, 0.2)"
              }}>
                <span style={{ fontSize: "2rem", color: "white" }}>
                  {user.fullName ? user.fullName.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
                </span>
              </div>
              
              {/* Profile Info */}
              <h2 style={{
                margin: "0 0 0.5rem 0",
                color: "#1f2937",
                fontSize: "1.5rem",
                fontWeight: "700"
              }}>{user.fullName || user.email}</h2>
              
              <div style={{
                display: "inline-block",
                padding: "0.5rem 1rem",
                borderRadius: "25px",
                fontSize: "0.8rem",
                fontWeight: "700",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
                background: "linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)",
                color: "#1e40af",
                marginBottom: "1.5rem"
              }}>
                {user.role}
              </div>
              
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <span style={{ fontSize: "1.2rem" }}>📧</span>
                  <div>
                    <div style={{ fontSize: "0.8rem", color: "#94a3b8", fontWeight: "500" }}>Email</div>
                    <div style={{ fontSize: "0.95rem", color: "#374151", fontWeight: "600" }}>{user.email}</div>
                  </div>
                </div>
                
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <span style={{ fontSize: "1.2rem" }}>🎓</span>
                  <div>
                    <div style={{ fontSize: "0.8rem", color: "#94a3b8", fontWeight: "500" }}>Status</div>
                    <div style={{ fontSize: "0.95rem", color: "#374151", fontWeight: "600" }}>Active Student</div>
                  </div>
                </div>
                
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <span style={{ fontSize: "1.2rem" }}>📅</span>
                  <div>
                    <div style={{ fontSize: "0.8rem", color: "#94a3b8", fontWeight: "500" }}>Member Since</div>
                    <div style={{ fontSize: "0.95rem", color: "#374151", fontWeight: "600" }}>2024</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions & Stats */}
          <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
            {/* Quick Actions */}
            <div style={{
              background: "white",
              borderRadius: "20px",
              padding: "2rem",
              boxShadow: "0 10px 40px rgba(15, 23, 42, 0.08)",
              border: "1px solid #f1f5f9"
            }}>
              <h3 style={{
                margin: "0 0 1.5rem 0",
                color: "#1f2937",
                fontSize: "1.25rem",
                fontWeight: "700"
              }}>Quick Actions</h3>
              
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: "1rem"
              }}>
                <Link
                  to="/resources"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "0.75rem",
                    padding: "1.5rem",
                    background: "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)",
                    borderRadius: "16px",
                    textDecoration: "none",
                    border: "1px solid #bbf7d0",
                    transition: "all 0.3s ease"
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-4px)";
                    e.currentTarget.style.boxShadow = "0 8px 25px rgba(5, 150, 105, 0.2)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  <span style={{ fontSize: "2rem" }}>📚</span>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: "1rem", fontWeight: "600", color: "#166534" }}>Resources</div>
                    <div style={{ fontSize: "0.85rem", color: "#15803d" }}>Browse & Book</div>
                  </div>
                </Link>
                
                <Link
                  to="/bookings"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "0.75rem",
                    padding: "1.5rem",
                    background: "linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)",
                    borderRadius: "16px",
                    textDecoration: "none",
                    border: "1px solid #bfdbfe",
                    transition: "all 0.3s ease"
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-4px)";
                    e.currentTarget.style.boxShadow = "0 8px 25px rgba(59, 130, 246, 0.2)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  <span style={{ fontSize: "2rem" }}>📅</span>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: "1rem", fontWeight: "600", color: "#1e40af" }}>Bookings</div>
                    <div style={{ fontSize: "0.85rem", color: "#1d4ed8" }}>My Schedule</div>
                  </div>
                </Link>
                
                <Link
                  to="/tickets"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "0.75rem",
                    padding: "1.5rem",
                    background: "linear-gradient(135deg, #fefce8 0%, #fef3c7 100%)",
                    borderRadius: "16px",
                    textDecoration: "none",
                    border: "1px solid #fde68a",
                    transition: "all 0.3s ease"
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-4px)";
                    e.currentTarget.style.boxShadow = "0 8px 25px rgba(245, 158, 11, 0.2)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  <span style={{ fontSize: "2rem" }}>🎫</span>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: "1rem", fontWeight: "600", color: "#92400e" }}>Tickets</div>
                    <div style={{ fontSize: "0.85rem", color: "#b45309" }}>Support</div>
                  </div>
                </Link>
                
                <Link
                  to="/notifications"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "0.75rem",
                    padding: "1.5rem",
                    background: "linear-gradient(135deg, #fdf4ff 0%, #f3e8ff 100%)",
                    borderRadius: "16px",
                    textDecoration: "none",
                    border: "1px solid #e9d5ff",
                    transition: "all 0.3s ease"
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-4px)";
                    e.currentTarget.style.boxShadow = "0 8px 25px rgba(168, 85, 247, 0.2)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  <span style={{ fontSize: "2rem" }}>🔔</span>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: "1rem", fontWeight: "600", color: "#6b21a8" }}>Notifications</div>
                    <div style={{ fontSize: "0.85rem", color: "7c3aed" }}>Updates</div>
                  </div>
                </Link>
              </div>
            </div>
            
            {/* Recent Activity */}
            <div style={{
              background: "white",
              borderRadius: "20px",
              padding: "2rem",
              boxShadow: "0 10px 40px rgba(15, 23, 42, 0.08)",
              border: "1px solid #f1f5f9"
            }}>
              <h3 style={{
                margin: "0 0 1.5rem 0",
                color: "#1f2937",
                fontSize: "1.25rem",
                fontWeight: "700"
              }}>Recent Activity</h3>
              
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "1rem",
                  padding: "1rem",
                  background: "#f8fafc",
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0"
                }}>
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "40px",
                    height: "40px",
                    background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
                    borderRadius: "10px"
                  }}>
                    <span style={{ fontSize: "1.2rem", color: "white" }}>✓</span>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: "0.95rem", fontWeight: "600", color: "#374151" }}>Booking Confirmed</div>
                    <div style={{ fontSize: "0.85rem", color: "#6b7280" }}>Lecture Hall A - Tomorrow 2:00 PM</div>
                  </div>
                </div>
                
                <div style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "1rem",
                  padding: "1rem",
                  background: "#f8fafc",
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0"
                }}>
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "40px",
                    height: "40px",
                    background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
                    borderRadius: "10px"
                  }}>
                    <span style={{ fontSize: "1.2rem", color: "white" }}>📝</span>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: "0.95rem", fontWeight: "600", color: "#374151" }}>Ticket Submitted</div>
                    <div style={{ fontSize: "0.85rem", color: "#6b7280" }}>Lab Equipment Issue - 2 hours ago</div>
                  </div>
                </div>
                
                <div style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "1rem",
                  padding: "1rem",
                  background: "#f8fafc",
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0"
                }}>
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "40px",
                    height: "40px",
                    background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
                    borderRadius: "10px"
                  }}>
                    <span style={{ fontSize: "1.2rem", color: "white" }}>🔔</span>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: "0.95rem", fontWeight: "600", color: "#374151" }}>System Update</div>
                    <div style={{ fontSize: "0.85rem", color: "#6b7280" }}>New resources available - Yesterday</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
          gap: "2rem"
        }}>
          <div style={{
            background: "white",
            borderRadius: "20px",
            padding: "2rem",
            boxShadow: "0 10px 40px rgba(15, 23, 42, 0.08)",
            border: "1px solid #f1f5f9",
            textAlign: "center"
          }}>
            <div style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: "60px",
              height: "60px",
              background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
              borderRadius: "16px",
              marginBottom: "1rem",
              boxShadow: "0 8px 25px rgba(5, 150, 105, 0.2)"
            }}>
              <span style={{ fontSize: "1.5rem", color: "white" }}>📚</span>
            </div>
            <h4 style={{
              margin: "0 0 0.5rem 0",
              fontSize: "2rem",
              fontWeight: "700",
              color: "#1f2937"
            }}>12</h4>
            <p style={{
              margin: 0,
              fontSize: "1rem",
              color: "#6b7280",
              fontWeight: "500"
            }}>Active Bookings</p>
          </div>
          
          <div style={{
            background: "white",
            borderRadius: "20px",
            padding: "2rem",
            boxShadow: "0 10px 40px rgba(15, 23, 42, 0.08)",
            border: "1px solid #f1f5f9",
            textAlign: "center"
          }}>
            <div style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: "60px",
              height: "60px",
              background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
              borderRadius: "16px",
              marginBottom: "1rem",
              boxShadow: "0 8px 25px rgba(59, 130, 246, 0.2)"
            }}>
              <span style={{ fontSize: "1.5rem", color: "white" }}>🎫</span>
            </div>
            <h4 style={{
              margin: "0 0 0.5rem 0",
              fontSize: "2rem",
              fontWeight: "700",
              color: "#1f2937"
            }}>3</h4>
            <p style={{
              margin: 0,
              fontSize: "1rem",
              color: "#6b7280",
              fontWeight: "500"
            }}>Pending Tickets</p>
          </div>
          
          <div style={{
            background: "white",
            borderRadius: "20px",
            padding: "2rem",
            boxShadow: "0 10px 40px rgba(15, 23, 42, 0.08)",
            border: "1px solid #f1f5f9",
            textAlign: "center"
          }}>
            <div style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: "60px",
              height: "60px",
              background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
              borderRadius: "16px",
              marginBottom: "1rem",
              boxShadow: "0 8px 25px rgba(245, 158, 11, 0.2)"
            }}>
              <span style={{ fontSize: "1.5rem", color: "white" }}>🔔</span>
            </div>
            <h4 style={{
              margin: "0 0 0.5rem 0",
              fontSize: "2rem",
              fontWeight: "700",
              color: "#1f2937"
            }}>8</h4>
            <p style={{
              margin: 0,
              fontSize: "1rem",
              color: "#6b7280",
              fontWeight: "500"
            }}>New Notifications</p>
          </div>
          
          <div style={{
            background: "white",
            borderRadius: "20px",
            padding: "2rem",
            boxShadow: "0 10px 40px rgba(15, 23, 42, 0.08)",
            border: "1px solid #f1f5f9",
            textAlign: "center"
          }}>
            <div style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: "60px",
              height: "60px",
              background: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)",
              borderRadius: "16px",
              marginBottom: "1rem",
              boxShadow: "0 8px 25px rgba(139, 92, 246, 0.2)"
            }}>
              <span style={{ fontSize: "1.5rem", color: "white" }}>⭐</span>
            </div>
            <h4 style={{
              margin: "0 0 0.5rem 0",
              fontSize: "2rem",
              fontWeight: "700",
              color: "#1f2937"
            }}>95%</h4>
            <p style={{
              margin: 0,
              fontSize: "1rem",
              color: "#6b7280",
              fontWeight: "500"
            }}>Satisfaction Rate</p>
          </div>
        </div>
      </div>
    </div>
  );
}
