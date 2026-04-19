import React, { useContext } from 'react';
import { AppContext } from '../App';

export default function DashboardPage() {
  const { user } = useContext(AppContext);
  return (
    <div>
      <h1>Dashboard</h1>
      <div className="grid two">
        <div className="card">
          <h3>Welcome, {user.fullName || user.email}</h3>
          <p>Current role: <strong>{user.role}</strong></p>
        </div>
        <div className="card">
          <h3>Available Modules</h3>
          <p>Resources, Bookings, Tickets, Notifications</p>
        </div>
      </div>
    </div>
  );
}
