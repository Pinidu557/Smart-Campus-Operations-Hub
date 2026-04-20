import React, { useContext, useEffect, useState } from 'react';
import { AppContext } from '../App';
import { getNotificationPreferences, updateNotificationPreferences } from '../notificationPreferencesApi';
import { Bell, CheckCircle2, AlertCircle, Calendar, MessageSquare, Settings } from 'lucide-react';

export default function NotificationPreferencesPage() {
  const { user } = useContext(AppContext);
  const [preferences, setPreferences] = useState({
    bookingEnabled: true,
    ticketStatusEnabled: true,
    commentEnabled: true
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    loadPreferences();
  }, [user]);

  const loadPreferences = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await getNotificationPreferences();
      setPreferences({
        bookingEnabled: data.bookingEnabled,
        ticketStatusEnabled: data.ticketStatusEnabled,
        commentEnabled: data.commentEnabled
      });
    } catch (error) {
      console.error('Failed to load preferences:', error);
      setMessage({ type: 'error', text: 'Failed to load notification preferences' });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage({ type: '', text: '' });
    try {
      await updateNotificationPreferences(preferences);
      setMessage({ type: 'success', text: 'Notification preferences saved successfully' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      console.error('Failed to save preferences:', error);
      setMessage({ type: 'error', text: 'Failed to save notification preferences' });
    } finally {
      setSaving(false);
    }
  };

  const Toggle = ({ enabled, onChange, label, icon: Icon, description }) => (
    <div style={{
      display: 'flex',
      alignItems: 'flex-start',
      gap: '1rem',
      padding: '1rem',
      border: '1px solid #e5e7eb',
      borderRadius: '0.5rem',
      backgroundColor: 'white'
    }}>
      <div style={{ flexShrink: 0 }}>
        <button
          onClick={() => onChange(!enabled)}
          style={{
            width: '48px',
            height: '24px',
            borderRadius: '12px',
            backgroundColor: enabled ? '#10b981' : '#d1d5db',
            border: 'none',
            cursor: 'pointer',
            position: 'relative',
            transition: 'background-color 0.2s'
          }}
        >
          <div style={{
            width: '20px',
            height: '20px',
            borderRadius: '50%',
            backgroundColor: 'white',
            position: 'absolute',
            top: '2px',
            left: enabled ? '26px' : '2px',
            transition: 'left 0.2s'
          }} />
        </button>
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
          <Icon size={20} style={{ color: enabled ? '#10b981' : '#6b7280' }} />
          <span style={{ fontWeight: '600', fontSize: '1rem' }}>{label}</span>
        </div>
        <p style={{ color: '#6b7280', fontSize: '0.875rem', margin: 0 }}>{description}</p>
      </div>
    </div>
  );

  if (!user) {
    return (
      <div className="card">
        <p>Please log in to manage your notification preferences.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h1>Notification Preferences</h1>
          <p className="page-description">Choose which notifications you want to receive</p>
        </div>
      </div>

      {message.text && (
        <div className="card" style={{
          marginBottom: '1rem',
          border: `1px solid ${message.type === 'success' ? '#10b981' : '#ef4444'}`,
          backgroundColor: message.type === 'success' ? '#f0fdf4' : '#fef2f2',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          {message.type === 'success' ? (
            <CheckCircle2 size={20} style={{ color: '#10b981' }} />
          ) : (
            <AlertCircle size={20} style={{ color: '#ef4444' }} />
          )}
          <span style={{ color: message.type === 'success' ? '#10b981' : '#ef4444' }}>{message.text}</span>
        </div>
      )}

      <div className="card" style={{ maxWidth: '600px' }}>
        {loading ? (
          <p>Loading preferences...</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <Toggle
              enabled={preferences.bookingEnabled}
              onChange={(value) => setPreferences({ ...preferences, bookingEnabled: value })}
              label="Booking Updates"
              icon={Calendar}
              description="Receive notifications when your bookings are approved, rejected, or cancelled"
            />
            <Toggle
              enabled={preferences.ticketStatusEnabled}
              onChange={(value) => setPreferences({ ...preferences, ticketStatusEnabled: value })}
              label="Ticket Status Updates"
              icon={AlertCircle}
              description="Receive notifications when your ticket status changes (e.g., resolved, in progress)"
            />
            <Toggle
              enabled={preferences.commentEnabled}
              onChange={(value) => setPreferences({ ...preferences, commentEnabled: value })}
              label="Comment Notifications"
              icon={MessageSquare}
              description="Receive notifications when someone comments on your tickets"
            />

            <div style={{ 
              borderTop: '1px solid #e5e7eb', 
              paddingTop: '1rem', 
              marginTop: '0.5rem',
              display: 'flex',
              justifyContent: 'flex-end'
            }}>
              <button
                onClick={handleSave}
                disabled={saving}
                style={{
                  padding: '0.5rem 1rem',
                  border: 'none',
                  borderRadius: '0.375rem',
                  backgroundColor: '#3b82f6',
                  color: 'white',
                  cursor: saving ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  opacity: saving ? 0.6 : 1
                }}
              >
                <Settings size={16} />
                {saving ? 'Saving...' : 'Save Preferences'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
