import React, { useMemo, useState } from 'react';
import { Link, Route, Routes, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import ResourcesPage from './pages/ResourcesPage';
import BookingsPage from './pages/BookingsPage';
import TicketsPage from './pages/TicketsPage';
import NotificationsPage from './pages/NotificationsPage';
import StudentHomePage from './pages/StudentHomePage';
import StudentAboutUsPage from './pages/StudentAboutUsPage';
import StudentContactUsPage from './pages/StudentContactUsPage';
import { LogIn } from 'lucide-react';

export const AppContext = React.createContext(null);

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('smart-campus-user');
    return saved ? JSON.parse(saved) : null;
  });

  const value = useMemo(() => ({
    user,
    setUser: (u) => {
      setUser(u);
      if (u) localStorage.setItem('smart-campus-user', JSON.stringify(u));
      else localStorage.removeItem('smart-campus-user');
    }
  }), [user]);

  if (!user) {
    return (
      <AppContext.Provider value={value}>
        <div className="public-layout">
          <nav className="public-nav">
            <div className="container">
              <Link to="/" className="logo">Smart Campus Hub</Link>
              <div className="nav-links">
                <Link to="/">Home</Link>
                <Link to="/about">About Us</Link>
                <Link to="/contact">Contact Us</Link>
                <div className="login-container">
                   <Link to="/login" className="login-btn">Login</Link>
                   <LogIn/>
                </div>
              </div>
            </div>
          </nav>
          <Routes>
            <Route path="/" element={<StudentHomePage />} />
            <Route path="/about" element={<StudentAboutUsPage />} />
            <Route path="/contact" element={<StudentContactUsPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </AppContext.Provider>
    );
  }

  return (
    <AppContext.Provider value={value}>
      <div className="layout">
        <aside className="sidebar">
          <h2>Smart Campus</h2>
          <p>{user.fullName}</p>
          <p className="muted">{user.role}</p>
          <nav>
            <Link to="/">Dashboard</Link>
            <Link to="/resources">Resources</Link>
            <Link to="/bookings">Bookings</Link>
            <Link to="/tickets">Tickets</Link>
            <Link to="/notifications">Notifications</Link>
          </nav>
          <button onClick={() => value.setUser(null)}>Logout</button>
        </aside>
        <main className="content">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/resources" element={<ResourcesPage />} />
            <Route path="/bookings" element={<BookingsPage />} />
            <Route path="/tickets" element={<TicketsPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </AppContext.Provider>
  );
}
