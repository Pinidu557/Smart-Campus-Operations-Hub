import React, { useContext, useEffect, useState } from 'react';
import { AppContext } from '../App';
import { getAllUsers, updateUserRole, updateUserStatus, getUserStats, getUserById } from '../userApi';
import { Users, Shield, UserCheck, AlertCircle, Search, BarChart3, X, User, Lock, Power } from 'lucide-react';

export default function UsersManagementPage() {
  const { user } = useContext(AppContext);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      loadUsers();
      loadStats();
    }
  }, [user]);

  const loadUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAllUsers(searchTerm, roleFilter, statusFilter);
      setUsers(data);
    } catch (err) {
      setError(err.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const data = await getUserStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to load stats:', err);
    }
  };

  const handleSearch = () => {
    loadUsers();
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setRoleFilter('');
    setStatusFilter('');
    loadUsers();
  };

  const handleRoleChange = async (userId, newRole) => {
    setError('');
    setSuccessMessage('');
    try {
      await updateUserRole(userId, newRole);
      setSuccessMessage('User role updated successfully');
      loadUsers();
      loadStats();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to update user role');
    }
  };

  const handleStatusChange = async (userId, newStatus) => {
    setError('');
    setSuccessMessage('');
    try {
      await updateUserStatus(userId, newStatus);
      setSuccessMessage('User status updated successfully');
      loadUsers();
      loadStats();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to update user status');
    }
  };

  const handleViewDetails = async (userId) => {
    try {
      const userData = await getUserById(userId);
      setSelectedUser(userData);
      setShowDetailsModal(true);
    } catch (err) {
      setError(err.message || 'Failed to load user details');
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

  const getStatusBadgeColor = (status) => {
    const colors = {
      ACTIVE: 'bg-green-100 text-green-800',
      BLOCKED: 'bg-red-100 text-red-800',
      DEACTIVATED: 'bg-gray-100 text-gray-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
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
          <p className="page-description">Manage user roles, status, and permissions</p>
        </div>
      </div>

      {stats && (
        <div className="card" style={{ marginBottom: '1rem' }}>
          <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <BarChart3 size={20} style={{ color: '#6b7280' }} />
              <div>
                <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Total Users</div>
                <div style={{ fontSize: '1.25rem', fontWeight: '600' }}>{stats.totalUsers}</div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <UserCheck size={20} style={{ color: '#10b981' }} />
              <div>
                <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Active</div>
                <div style={{ fontSize: '1.25rem', fontWeight: '600', color: '#10b981' }}>{stats.activeUsers}</div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Lock size={20} style={{ color: '#ef4444' }} />
              <div>
                <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Blocked</div>
                <div style={{ fontSize: '1.25rem', fontWeight: '600', color: '#ef4444' }}>{stats.blockedUsers}</div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Power size={20} style={{ color: '#6b7280' }} />
              <div>
                <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Deactivated</div>
                <div style={{ fontSize: '1.25rem', fontWeight: '600', color: '#6b7280' }}>{stats.deactivatedUsers}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="card" style={{ marginBottom: '1rem' }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '0.5rem', flex: '1', minWidth: '200px' }}>
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              style={{
                flex: '1',
                padding: '0.5rem 0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '0.375rem',
                minWidth: '200px'
              }}
            />
            <button onClick={handleSearch} style={{ padding: '0.5rem 1rem', border: 'none', borderRadius: '0.375rem', backgroundColor: '#3b82f6', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Search size={16} />
              Search
            </button>
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            style={{ padding: '0.5rem 0.75rem', border: '1px solid #d1d5db', borderRadius: '0.375rem', backgroundColor: 'white', cursor: 'pointer' }}
          >
            <option value="">All Roles</option>
            <option value="USER">USER</option>
            <option value="ADMIN">ADMIN</option>
            <option value="TECHNICIAN">TECHNICIAN</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ padding: '0.5rem 0.75rem', border: '1px solid #d1d5db', borderRadius: '0.375rem', backgroundColor: 'white', cursor: 'pointer' }}
          >
            <option value="">All Status</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="BLOCKED">BLOCKED</option>
            <option value="DEACTIVATED">DEACTIVATED</option>
          </select>
          <button onClick={handleClearFilters} style={{ padding: '0.5rem 1rem', border: 'none', borderRadius: '0.375rem', backgroundColor: '#6b7280', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <X size={16} />
            Clear
          </button>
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
                <th style={{ textAlign: 'left', padding: '0.75rem', fontWeight: '600' }}>Status</th>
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
                    <span className={getStatusBadgeColor(userItem.status)} style={{ 
                      padding: '0.25rem 0.5rem', 
                      borderRadius: '0.375rem', 
                      fontSize: '0.875rem',
                      fontWeight: '500'
                    }}>
                      {userItem.status || 'ACTIVE'}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <select
                        value={userItem.role}
                        onChange={(e) => handleRoleChange(userItem.id, e.target.value)}
                        style={{
                          padding: '0.375rem 0.5rem',
                          borderRadius: '0.375rem',
                          border: '1px solid #3b82f6',
                          backgroundColor: '#eff6ff',
                          cursor: 'pointer',
                          fontSize: '0.875rem',
                          fontWeight: '500',
                          color: '#1e40af'
                        }}
                      >
                        <option value="USER">USER</option>
                        <option value="ADMIN">ADMIN</option>
                        <option value="TECHNICIAN">TECHNICIAN</option>
                      </select>
                      <select
                        value={userItem.status || 'ACTIVE'}
                        onChange={(e) => handleStatusChange(userItem.id, e.target.value)}
                        style={{
                          padding: '0.375rem 0.5rem',
                          borderRadius: '0.375rem',
                          border: '1px solid #8b5cf6',
                          backgroundColor: '#f5f3ff',
                          cursor: 'pointer',
                          fontSize: '0.875rem',
                          fontWeight: '500',
                          color: '#5b21b6'
                        }}
                      >
                        <option value="ACTIVE">ACTIVE</option>
                        <option value="BLOCKED">BLOCKED</option>
                        <option value="DEACTIVATED">DEACTIVATED</option>
                      </select>
                      <button
                        onClick={() => handleViewDetails(userItem.id)}
                        style={{
                          padding: '0.375rem 0.5rem',
                          borderRadius: '0.375rem',
                          border: 'none',
                          backgroundColor: '#10b981',
                          color: 'white',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center'
                        }}
                        title="View Details"
                      >
                        <User size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showDetailsModal && selectedUser && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div className="card" style={{ maxWidth: '500px', width: '90%', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2>User Details</h2>
              <button onClick={() => setShowDetailsModal(false)} style={{ border: 'none', background: 'none', cursor: 'pointer' }}>
                <X size={24} />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {selectedUser.imageUrl && (
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <img 
                    src={selectedUser.imageUrl} 
                    alt={selectedUser.fullName}
                    style={{ width: '100px', height: '100px', borderRadius: '50%', objectFit: 'cover' }}
                  />
                </div>
              )}
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>Full Name</label>
                <div style={{ padding: '0.5rem', backgroundColor: '#f9fafb', borderRadius: '0.375rem' }}>{selectedUser.fullName || 'N/A'}</div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>Email</label>
                <div style={{ padding: '0.5rem', backgroundColor: '#f9fafb', borderRadius: '0.375rem' }}>{selectedUser.email}</div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>Role</label>
                <div style={{ padding: '0.5rem', backgroundColor: '#f9fafb', borderRadius: '0.375rem' }}>
                  <span className={getRoleBadgeColor(selectedUser.role)} style={{ 
                    padding: '0.25rem 0.5rem', 
                    borderRadius: '0.375rem', 
                    fontSize: '0.875rem',
                    fontWeight: '500'
                  }}>
                    {selectedUser.role}
                  </span>
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>Status</label>
                <div style={{ padding: '0.5rem', backgroundColor: '#f9fafb', borderRadius: '0.375rem' }}>
                  <span className={getStatusBadgeColor(selectedUser.status)} style={{ 
                    padding: '0.25rem 0.5rem', 
                    borderRadius: '0.375rem', 
                    fontSize: '0.875rem',
                    fontWeight: '500'
                  }}>
                    {selectedUser.status || 'ACTIVE'}
                  </span>
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>Provider</label>
                <div style={{ padding: '0.5rem', backgroundColor: '#f9fafb', borderRadius: '0.375rem' }}>{selectedUser.provider || 'LOCAL'}</div>
              </div>
              {selectedUser.providerId && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>Provider ID</label>
                  <div style={{ padding: '0.5rem', backgroundColor: '#f9fafb', borderRadius: '0.375rem', fontFamily: 'monospace' }}>{selectedUser.providerId}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
