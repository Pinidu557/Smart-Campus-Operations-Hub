import React, { useContext, useEffect, useState } from 'react';
import { AppContext } from '../App';
import { getCurrentUser, getAllUsers, updateUserRole } from '../userApi';
import { Users, Shield, UserCheck, AlertCircle } from 'lucide-react';

export default function UsersManagementPage() {
  const { user } = useContext(AppContext);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      loadUsers();
    }
  }, [user]);

  const loadUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAllUsers();
      setUsers(data);
    } catch (err) {
      setError(err.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    setError('');
    setSuccessMessage('');
    try {
      await updateUserRole(userId, newRole);
      setSuccessMessage('User role updated successfully');
      loadUsers();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to update user role');
    }
  };

  const getRoleBadgeColor = (role) => {
    const colors = {
      USER: 'bg-blue-100 text-blue-800',
      ADMIN: 'bg-purple-100 text-purple-800',
      TECHNICIAN: 'bg-green-100 text-green-800'
    };
    return colors[role] || 'bg-gray-100 text-gray-800';
  };

  if (user?.role !== 'ADMIN') {
    return (
      <div className="card">
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <AlertCircle size={48} style={{ color: '#ef4444', marginBottom: '1rem' }} />
          <h2>Access Denied</h2>
          <p>You don't have permission to access this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h1>User Management</h1>
          <p className="page-description">Manage user roles and permissions</p>
        </div>
      </div>

      {error && (
        <div className="card" style={{ marginBottom: '1rem', border: '1px solid #ef4444', backgroundColor: '#fef2f2' }}>
          <p style={{ color: '#ef4444' }}>{error}</p>
        </div>
      )}

      {successMessage && (
        <div className="card" style={{ marginBottom: '1rem', border: '1px solid #10b981', backgroundColor: '#f0fdf4' }}>
          <p style={{ color: '#10b981' }}>{successMessage}</p>
        </div>
      )}

      <div className="card">
        {loading ? (
          <p>Loading users...</p>
        ) : users.length === 0 ? (
          <p>No users found.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                <th style={{ textAlign: 'left', padding: '0.75rem', fontWeight: '600' }}>User</th>
                <th style={{ textAlign: 'left', padding: '0.75rem', fontWeight: '600' }}>Email</th>
                <th style={{ textAlign: 'left', padding: '0.75rem', fontWeight: '600' }}>Provider</th>
                <th style={{ textAlign: 'left', padding: '0.75rem', fontWeight: '600' }}>Role</th>
                <th style={{ textAlign: 'left', padding: '0.75rem', fontWeight: '600' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((userItem) => (
                <tr key={userItem.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                  <td style={{ padding: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      {userItem.imageUrl ? (
                        <img 
                          src={userItem.imageUrl} 
                          alt={userItem.fullName}
                          style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }}
                        />
                      ) : (
                        <Users size={32} style={{ color: '#6b7280' }} />
                      )}
                      <div>
                        <div style={{ fontWeight: '500' }}>{userItem.fullName || 'N/A'}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '0.75rem', color: '#6b7280' }}>{userItem.email}</td>
                  <td style={{ padding: '0.75rem' }}>
                    <span style={{ 
                      padding: '0.25rem 0.5rem', 
                      borderRadius: '0.375rem', 
                      fontSize: '0.875rem',
                      backgroundColor: userItem.provider === 'GOOGLE' ? '#dbeafe' : '#f3f4f6',
                      color: userItem.provider === 'GOOGLE' ? '#1e40af' : '#374151'
                    }}>
                      {userItem.provider || 'LOCAL'}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <span className={getRoleBadgeColor(userItem.role)} style={{ 
                      padding: '0.25rem 0.5rem', 
                      borderRadius: '0.375rem', 
                      fontSize: '0.875rem',
                      fontWeight: '500'
                    }}>
                      {userItem.role}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <select
                      value={userItem.role}
                      onChange={(e) => handleRoleChange(userItem.id, e.target.value)}
                      style={{
                        padding: '0.375rem 0.5rem',
                        borderRadius: '0.375rem',
                        border: '1px solid #d1d5db',
                        backgroundColor: 'white',
                        cursor: 'pointer'
                      }}
                    >
                      <option value="USER">USER</option>
                      <option value="ADMIN">ADMIN</option>
                      <option value="TECHNICIAN">TECHNICIAN</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
