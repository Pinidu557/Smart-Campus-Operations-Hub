import React, { useContext, useEffect, useState } from 'react';
import { AppContext } from '../App';
import { getNotifications, markNotificationAsRead } from '../api';
import { getNotificationPreferences, updateNotificationPreferences } from '../notificationPreferencesApi';
import { Bell, BellRing, Check, CheckCircle2, Circle, Calendar, AlertCircle, MessageSquare, Settings, X } from 'lucide-react';

export default function NotificationsPage() {
  const { user } = useContext(AppContext);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [preferences, setPreferences] = useState({
    bookingEnabled: true,
    ticketStatusEnabled: true,
    commentEnabled: true
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showPreferencesModal, setShowPreferencesModal] = useState(false);

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadPreferences = async () => {
    if (!user) return;
    try {
      const data = await getNotificationPreferences();
      setPreferences({
        bookingEnabled: data.bookingEnabled,
        ticketStatusEnabled: data.ticketStatusEnabled,
        commentEnabled: data.commentEnabled
      });
    } catch (error) {
      console.error('Failed to load preferences:', error);
    }
  };

  const handleSavePreferences = async () => {
    setSaving(true);
    setMessage({ type: '', text: '' });
    try {
      await updateNotificationPreferences(preferences);
      setMessage({ type: 'success', text: 'Preferences saved successfully' });
      setTimeout(() => {
        setMessage({ type: '', text: '' });
        setShowPreferencesModal(false);
      }, 1500);
    } catch (error) {
      console.error('Failed to save preferences:', error);
      setMessage({ type: 'error', text: 'Failed to save preferences' });
    } finally {
      setSaving(false);
    }
  };

  const handleOpenPreferences = () => {
    loadPreferences();
    setShowPreferencesModal(true);
  };

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const data = await getNotifications();
      setNotifications(data);
    } catch (error) {
      console.error('Failed to load notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await markNotificationAsRead(id);
      loadNotifications();
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    const unreadNotifications = notifications.filter(n => !n.read);
    for (const notification of unreadNotifications) {
      try {
        await markNotificationAsRead(notification.id);
      } catch (error) {
        console.error('Failed to mark notification as read:', error);
      }
    }
    loadNotifications();
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''} ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} hour${Math.floor(diffInMinutes / 60) > 1 ? 's' : ''} ago`;
    return date.toLocaleDateString();
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const Toggle = ({ enabled, onChange, label, icon: Icon, description }) => (
    <div style={{
      display: 'flex',
      alignItems: 'flex-start',
      gap: '1rem',
      padding: '0.75rem',
      borderBottom: '1px solid #e5e7eb'
    }}>
      <div style={{ flexShrink: 0 }}>
        <button
          onClick={() => onChange(!enabled)}
          style={{
            width: '44px',
            height: '22px',
            borderRadius: '11px',
            backgroundColor: enabled ? '#10b981' : '#d1d5db',
            border: 'none',
            cursor: 'pointer',
            position: 'relative',
            transition: 'background-color 0.2s'
          }}
        >
          <div style={{
            width: '18px',
            height: '18px',
            borderRadius: '50%',
            backgroundColor: 'white',
            position: 'absolute',
            top: '2px',
            left: enabled ? '24px' : '2px',
            transition: 'left 0.2s'
          }} />
        </button>
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
          <Icon size={18} style={{ color: enabled ? '#10b981' : '#6b7280' }} />
          <span style={{ fontWeight: '600', fontSize: '0.9rem' }}>{label}</span>
        </div>
        <p style={{ color: '#6b7280', fontSize: '0.8rem', margin: 0 }}>{description}</p>
      </div>
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h1>Notifications</h1>
          <p className="page-description">
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
          </p>
        </div>
        <div className="page-actions" style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={handleOpenPreferences}
            style={{
              padding: '0.5rem',
              border: '1px solid #e5e7eb',
              borderRadius: '0.375rem',
              backgroundColor: 'white',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
            title="Notification Preferences"
          >
            <Settings size={18} color="#374151" />
          </button>
          {unreadCount > 0 && (
            <button 
              className="mark-all-read-btn"
              onClick={handleMarkAllAsRead}
            >
              <CheckCircle2 size={16} />
              Mark all as read
            </button>
          )}
        </div>
      </div>

      {showPreferencesModal && (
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
        }} onClick={() => setShowPreferencesModal(false)}>
          <div className="card" style={{
            width: '90%',
            maxWidth: '450px',
            maxHeight: '90vh',
            overflowY: 'auto'
          }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Settings size={20} />
                <h3 style={{ margin: 0, fontSize: '1rem' }}>Notification Preferences</h3>
              </div>
              <button
                onClick={() => setShowPreferencesModal(false)}
                style={{
                  padding: '0.25rem',
                  border: 'none',
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                  borderRadius: '0.25rem'
                }}
              >
                <X size={20} />
              </button>
            </div>

            {message.text && (
              <div style={{
                marginBottom: '0.75rem',
                padding: '0.5rem 0.75rem',
                borderRadius: '0.375rem',
                border: `1px solid ${message.type === 'success' ? '#10b981' : '#ef4444'}`,
                backgroundColor: message.type === 'success' ? '#f0fdf4' : '#fef2f2',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontSize: '0.875rem'
              }}>
                {message.type === 'success' ? (
                  <CheckCircle2 size={16} style={{ color: '#10b981' }} />
                ) : (
                  <AlertCircle size={16} style={{ color: '#ef4444' }} />
                )}
                <span style={{ color: message.type === 'success' ? '#10b981' : '#ef4444' }}>{message.text}</span>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <Toggle
                enabled={preferences.bookingEnabled}
                onChange={(value) => setPreferences({ ...preferences, bookingEnabled: value })}
                label="Booking Updates"
                icon={Calendar}
                description="Receive notifications for booking approval/rejection"
              />
              <Toggle
                enabled={preferences.ticketStatusEnabled}
                onChange={(value) => setPreferences({ ...preferences, ticketStatusEnabled: value })}
                label="Ticket Status Updates"
                icon={AlertCircle}
                description="Receive notifications when ticket status changes"
              />
              <Toggle
                enabled={preferences.commentEnabled}
                onChange={(value) => setPreferences({ ...preferences, commentEnabled: value })}
                label="Comment Notifications"
                icon={MessageSquare}
                description="Receive notifications for new comments on tickets"
              />
            </div>

            <div style={{ 
              marginTop: '0.75rem',
              paddingTop: '0.75rem',
              borderTop: '1px solid #e5e7eb',
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '0.5rem'
            }}>
              <button
                onClick={() => setShowPreferencesModal(false)}
                style={{
                  padding: '0.375rem 0.75rem',
                  border: '1px solid #e5e7eb',
                  borderRadius: '0.375rem',
                  backgroundColor: 'white',
                  color: '#374151',
                  cursor: 'pointer',
                  fontSize: '0.875rem'
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleSavePreferences}
                disabled={saving}
                style={{
                  padding: '0.375rem 0.75rem',
                  border: 'none',
                  borderRadius: '0.375rem',
                  backgroundColor: '#3b82f6',
                  color: 'white',
                  cursor: saving ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '0.875rem',
                  opacity: saving ? 0.6 : 1
                }}
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="notifications-container">
        {loading ? (
          <div className="loading-state">
            <p>Loading notifications...</p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <Bell size={48} />
            </div>
            <h3>No notifications yet</h3>
            <p>You'll see notifications for booking updates, ticket changes, and comments here.</p>
          </div>
        ) : (
          <div className="notifications-list">
            {notifications.map((notification) => (
              <div 
                key={notification.id} 
                className={`notification-card ${!notification.read ? 'unread' : 'read'}`}
              >
                <div className="notification-icon">
                  {notification.read ? (
                    <Circle size={20} className="read-icon" />
                  ) : (
                    <BellRing size={20} className="unread-icon" />
                  )}
                </div>
                <div className="notification-content">
                  <p className="notification-message">{notification.message}</p>
                  <p className="notification-time">{formatDate(notification.createdAt)}</p>
                </div>
                <div className="notification-actions">
                  {!notification.read && (
                    <button 
                      className="mark-read-btn"
                      onClick={() => handleMarkAsRead(notification.id)}
                      title="Mark as read"
                    >
                      <Check size={16} />
                      Mark as read
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
