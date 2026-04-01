import React, { useContext } from 'react';
import { AppContext } from '../App';

export default function DashboardPage() {
  const { user } = useContext(AppContext);
  return (
    <div>
      <h1>Dashboard</h1>
      <div className="grid three">
        <div className="card"><h3>Role-aware access</h3><p>Current role: {user.role}</p></div>
        <div className="card"><h3>Modules</h3><p>Resources, bookings, tickets, notifications</p></div>
        <div className="card"><h3>Innovation idea</h3><p>Add QR verification, analytics, and SLA timers for extra marks.</p></div>
      </div>
    </div>
  );
}
