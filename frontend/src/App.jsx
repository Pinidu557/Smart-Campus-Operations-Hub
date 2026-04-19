import React, { useMemo, useState } from 'react';
import { Link, NavLink, Route, Routes, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import ResourcesPage from './pages/ResourcesPage';
import BookingsPage from './pages/BookingsPage';
import TicketsPage from './pages/TicketsPage';
import NotificationsPage from './pages/NotificationsPage';
import UsersManagementPage from './pages/UsersManagementPage';
import StudentHomePage from './pages/StudentHomePage';
import StudentAboutUsPage from './pages/StudentAboutUsPage';
import StudentContactUsPage from './pages/StudentContactUsPage';
import NotificationPanel from './components/NotificationPanel';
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
            <NavLink to="/" className={({ isActive }) => isActive ? "active" : ""}>Dashboard</NavLink>
            <NavLink to="/resources" className={({ isActive }) => isActive ? "active" : ""}>Resources</NavLink>
            <NavLink to="/bookings" className={({ isActive }) => isActive ? "active" : ""}>Bookings</NavLink>
            <NavLink to="/tickets" className={({ isActive }) => isActive ? "active" : ""}>Tickets</NavLink>
            <NavLink to="/notifications" className={({ isActive }) => isActive ? "active" : ""}>Notifications</NavLink>
            {user.role === 'ADMIN' && (
              <NavLink to="/users" className={({ isActive }) => isActive ? "active" : ""}>Users</NavLink>
            )}
          </nav>
          <button onClick={() => value.setUser(null)}>Logout</button>
        </aside>
        <main className="content">
          <div className="floating-notification">
            <NotificationPanel />
          </div>
          <div className="main-content">
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/resources" element={<ResourcesPage />} />
              <Route path="/bookings" element={<BookingsPage />} />
              <Route path="/tickets" element={<TicketsPage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/users" element={<UsersManagementPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </main>
      </div>
    </AppContext.Provider>
  );
}
