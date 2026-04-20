import React, { useMemo, useState } from 'react';
import { Link, NavLink, Route, Routes, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import ResourcesPage from './pages/ResourcesPage';
import AdminResourcesPage from './pages/AdminResourcesPage';
import BookingsPage from './pages/BookingsPage';
import TicketsPage from './pages/TicketsPage';
import NotificationsPage from './pages/NotificationsPage';
import NotificationPreferencesPage from './pages/NotificationPreferencesPage';
import UsersManagementPage from './pages/UsersManagementPage';
import StudentHomePage from './pages/StudentHomePage';
import StudentAboutUsPage from './pages/StudentAboutUsPage';
import StudentContactUsPage from './pages/StudentContactUsPage';
import NotificationPanel from './components/NotificationPanel';
import { LogIn, Users as UsersIcon } from 'lucide-react';

const ProtectedRoute = ({ children, requiredRoles }) => {
  const user = JSON.parse(localStorage.getItem('smart-campus-user'));
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  if (requiredRoles && !requiredRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }
  
  return children;
};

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
          <p style={{ fontWeight: 'bold', color: '#e0e0e0', fontSize: '1.1em' }}>{user.role}</p>
          <nav>
            <NavLink to="/" className={({ isActive }) => isActive ? "active" : ""}>Dashboard</NavLink>
            {user.role === 'ADMIN' ? (
              <NavLink to="/admin-resources" className={({ isActive }) => isActive ? "active" : ""}>Manage Resources</NavLink>
            ) : (
              <NavLink to="/resources" className={({ isActive }) => isActive ? "active" : ""}>Resources</NavLink>
            )}
            <NavLink to="/bookings" className={({ isActive }) => isActive ? "active" : ""}>Bookings</NavLink>
            <NavLink to="/tickets" className={({ isActive }) => isActive ? "active" : ""}>Tickets</NavLink>
            <NavLink to="/notifications" className={({ isActive }) => isActive ? "active" : ""}>Notifications</NavLink>
            <NavLink to="/notification-preferences" className={({ isActive }) => isActive ? "active" : ""}>Preferences</NavLink>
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
              <Route path="/" element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              } />
              <Route path="/resources" element={
                <ProtectedRoute>
                  <ResourcesPage />
                </ProtectedRoute>
              } />
              <Route path="/admin-resources" element={
                <ProtectedRoute requiredRoles={['ADMIN']}>
                  <AdminResourcesPage />
                </ProtectedRoute>
              } />
              <Route path="/bookings" element={
                <ProtectedRoute>
                  <BookingsPage />
                </ProtectedRoute>
              } />
              <Route path="/tickets" element={
                <ProtectedRoute requiredRoles={['ADMIN', 'TECHNICIAN', 'USER']}>
                  <TicketsPage />
                </ProtectedRoute>
              } />
              <Route path="/notifications" element={
                <ProtectedRoute>
                  <NotificationsPage />
                </ProtectedRoute>
              } />
              <Route path="/notification-preferences" element={
                <ProtectedRoute>
                  <NotificationPreferencesPage />
                </ProtectedRoute>
              } />
              <Route path="/users" element={
                <ProtectedRoute requiredRoles={['ADMIN']}>
                  <UsersManagementPage />
                </ProtectedRoute>
              } />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </main>
      </div>
    </AppContext.Provider>
  );
}
