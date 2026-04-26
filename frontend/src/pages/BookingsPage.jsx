import React, { useContext, useEffect, useState } from 'react';
import { AppContext } from '../App';
import { api } from '../api';
import { Calendar, Clock, MapPin, Users, Plus, Check, X, Trash2, Building2, ArrowLeft } from 'lucide-react';

const emptyForm = { resourceId: '', startTime: '', endTime: '', purpose: '', expectedAttendees: 1 };

export default function BookingsPage() {
  const { user } = useContext(AppContext);
  const [resources, setResources] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState('');
  const [validationError, setValidationError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [selectedResource, setSelectedResource] = useState(null);
  const [showBookingsList, setShowBookingsList] = useState(false);

  useEffect(() => { load(); }, []);
  const load = async () => {
    setResources(await api('/resources'));
    setBookings(await api('/bookings'));
  };

  const parseAvailabilityWindow = (availabilityWindow) => {
    if (!availabilityWindow) return { startTime: null, endTime: null };
    
    const parts = availabilityWindow.split(' - ');
    if (parts.length === 2) {
      return {
        startTime: parts[0].trim(),
        endTime: parts[1].trim()
      };
    }
    return { startTime: null, endTime: null };
  };

  const getResourceBookingStatus = (resourceId) => {
    // Check ALL approved bookings for this resource
    const approvedBookings = bookings.filter(booking => 
      booking.resource?.id === resourceId && 
      booking.status === 'APPROVED'
    );
    
    if (approvedBookings.length > 0) {
      const activeBooking = approvedBookings[0];
      const isCurrentUserBooking = activeBooking.requestedBy?.email === user?.email;
      
      return {
        isBooked: true,
        booking: activeBooking,
        bookedPeriod: `${new Date(activeBooking.startTime).toLocaleDateString()} ${new Date(activeBooking.startTime).toLocaleTimeString()} - ${new Date(activeBooking.endTime).toLocaleTimeString()}`,
        isCurrentUserBooking,
        bookedBy: isCurrentUserBooking ? 'You' : activeBooking.requestedBy?.fullName || 'Another user'
      };
    }
    
    return { isBooked: false, booking: null, bookedPeriod: null, isCurrentUserBooking: false, bookedBy: null };
  };

  const openBookingForm = (resource) => {
    setSelectedResource(resource);
    const availability = parseAvailabilityWindow(resource.availabilityWindow);
    
    // Set form with resource constraints
    setForm({ 
      ...emptyForm, 
      resourceId: resource.id,
      startTime: availability.startTime || '',
      endTime: availability.endTime || ''
    });
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setSelectedResource(null);
    setForm(emptyForm);
    setMessage('');
  };

  const validateForm = () => {
    setValidationError('');
    
    if (!form.startTime || !form.endTime) {
      setValidationError('Please select both start and end times');
      return false;
    }
    
    const startDate = new Date(form.startTime);
    const endDate = new Date(form.endTime);
    
    if (endDate <= startDate) {
      setValidationError('End time must be after start time');
      return false;
    }
    
    // Check if booking is within resource availability
    if (selectedResource && selectedResource.availabilityWindow) {
      const availability = parseAvailabilityWindow(selectedResource.availabilityWindow);
      
      if (availability.startTime && availability.endTime) {
        const resourceStart = new Date(availability.startTime);
        const resourceEnd = new Date(availability.endTime);
        
        if (startDate < resourceStart || endDate > resourceEnd) {
          setValidationError(`Booking must be within resource availability: ${resourceStart.toLocaleString()} - ${resourceEnd.toLocaleString()}`);
          return false;
        }
      }
    }
    
    // Check if attendee count exceeds resource capacity
    if (selectedResource && selectedResource.capacity) {
      const attendeeCount = Number(form.expectedAttendees);
      if (attendeeCount > selectedResource.capacity) {
        setValidationError(`Cannot book more than ${selectedResource.capacity} attendees. Resource capacity: ${selectedResource.capacity}`);
        return false;
      }
    }
    
    return true;
  };

  const submit = async (e) => {
    e.preventDefault();
    setMessage('');
    
    if (!validateForm()) {
      return;
    }
    
    try {
      await api('/bookings', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          resourceId: Number(form.resourceId),
          expectedAttendees: Number(form.expectedAttendees)
        })
      });
      setMessage('Booking created successfully');
      setForm(emptyForm);
      setValidationError('');
      load();
      setTimeout(() => closeForm(), 1500);
    } catch (err) {
      setMessage(err.message);
    }
  };

  const decide = async (id, approved) => {
    const action = approved ? 'approve' : 'reject';
    const confirmation = window.confirm(`Are you sure you want to ${action} this booking?`);
    
    if (confirmation) {
      await api(`/bookings/${id}/decision`, {
        method: 'PATCH',
        body: JSON.stringify({ approved, reason: approved ? 'Approved by admin' : 'Rejected by admin' })
      });
      load();
    }
  };

  const cancel = async (id) => { await api(`/bookings/${id}/cancel`, { method: 'PATCH' }); load(); };

  const cancelBooking = async (bookingId) => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      try {
        await api(`/bookings/${bookingId}/cancel`, { method: 'PATCH' });
        load(); // Refresh bookings list
      } catch (err) {
        console.error('Error cancelling booking:', err);
        alert('Failed to cancel booking. Please try again.');
      }
    }
  };

  const deleteBooking = async (bookingId) => {
    if (window.confirm('Are you sure want to delete this cancelled booking?')) {
      try {
        await api(`/bookings/${bookingId}`, { method: 'DELETE' });
        load(); // Refresh bookings list
      } catch (err) {
        console.error('Error deleting booking:', err);
        alert('Failed to delete booking. Please try again.');
      }
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      PENDING: 'bg-yellow-100 text-yellow-800',
      APPROVED: 'bg-green-100 text-green-800',
      REJECTED: 'bg-red-100 text-red-800',
      CANCELLED: 'bg-gray-100 text-gray-800'
    };
    return styles[status] || 'bg-gray-100 text-gray-800';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (showForm) {
    return (
      <div className="bookings-page">
        <div className="bookings-header">
          <button className="back-button" onClick={closeForm}>
            <ArrowLeft size={20} />
            Back to Resources
          </button>
        </div>
        <div className="booking-form-card booking-form-full-width">
          <div className="booking-form-header">
            {/* <Plus className="booking-form-icon" size={20} /> */}
            <h2>Book: {selectedResource?.name}</h2>
          </div>
          
          {/* Show resource availability */}
          {selectedResource?.availabilityWindow && (
            <div style={{ 
              backgroundColor: '#f0f9ff', 
              border: '1px solid #0ea5e9', 
              borderRadius: '8px', 
              padding: '12px', 
              marginBottom: '20px',
              fontSize: '14px'
            }}>
              <strong>Resource Availability:</strong> {selectedResource.availabilityWindow}
            </div>
          )}
          
          <form className="booking-form" onSubmit={submit}>
            <div className="booking-form-row">
              <div className="booking-form-group">
                <label className="booking-form-label">
                  <Clock size={16} />
                  Start Time
                </label>
                <input 
                  type="datetime-local" 
                  className="booking-form-input"
                  value={form.startTime} 
                  min={(() => {
                    const availability = selectedResource?.availabilityWindow ? 
                      parseAvailabilityWindow(selectedResource.availabilityWindow) : null;
                    return availability?.startTime || new Date().toISOString().slice(0, 16);
                  })()}
                  max={(() => {
                    const availability = selectedResource?.availabilityWindow ? 
                      parseAvailabilityWindow(selectedResource.availabilityWindow) : null;
                    return availability?.endTime || null;
                  })()}
                  onChange={(e) => setForm({ ...form, startTime: e.target.value })} 
                  required 
                />
              </div>
              <div className="booking-form-group">
                <label className="booking-form-label">
                  <Clock size={16} />
                  End Time
                </label>
                <input 
                  type="datetime-local" 
                  className="booking-form-input"
                  value={form.endTime} 
                  min={form.startTime || (() => {
                    const availability = selectedResource?.availabilityWindow ? 
                      parseAvailabilityWindow(selectedResource.availabilityWindow) : null;
                    return availability?.startTime || new Date().toISOString().slice(0, 16);
                  })()}
                  max={(() => {
                    const availability = selectedResource?.availabilityWindow ? 
                      parseAvailabilityWindow(selectedResource.availabilityWindow) : null;
                    return availability?.endTime || null;
                  })()}
                  onChange={(e) => setForm({ ...form, endTime: e.target.value })} 
                  required 
                />
              </div>
            </div>

            <div className="booking-form-group">
              <label className="booking-form-label">
                <MapPin size={16} />
                Purpose
              </label>
              <input 
                className="booking-form-input"
                placeholder="Describe the purpose of this booking"
                value={form.purpose} 
                onChange={(e) => setForm({ ...form, purpose: e.target.value })} 
                required 
              />
            </div>

            <div className="booking-form-group">
              <label className="booking-form-label">
                <Users size={16} />
                Expected Attendees
                {selectedResource?.capacity && (
                  <span style={{ fontSize: '12px', color: '#666', marginLeft: '8px' }}>
                    (Max: {selectedResource.capacity})
                  </span>
                )}
              </label>
              <input 
                type="number" 
                className="booking-form-input"
                value={form.expectedAttendees} 
                onChange={(e) => setForm({ ...form, expectedAttendees: e.target.value })} 
                min="1" 
                max={selectedResource?.capacity || ''}
              />
            </div>

            <button type="submit" className="booking-submit-btn">
              {/* <Plus size={18} /> */}
              Submit Booking
            </button>
            {validationError && <p className="booking-message" style={{ color: '#dc2626' }}>{validationError}</p>}
            {message && <p className="booking-message">{message}</p>}
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="bookings-page">
      <div className="bookings-header">
        <div className="bookings-header-content">
          <h1 className="bookings-title">
            <Calendar className="bookings-title-icon" size={32} />
            Resource Bookings
          </h1>
          <p className="bookings-subtitle">
            {user?.role === 'ADMIN' ? 'View and manage resource bookings' : 'Select a resource to make a booking'}
          </p>
        </div>
        <button className="view-bookings-btn" onClick={() => setShowBookingsList(true)}>
          <Calendar size={18} />
          Existing Bookings
        </button>
      </div>

      <div className="resources-grid">
        {resources.map(resource => {
          const bookingStatus = getResourceBookingStatus(resource.id);
          
          return (
            <div key={resource.id} className="resource-card">
              <div className="resource-card-icon">
                <Building2 size={32} />
              </div>
              <h3 className="resource-card-title">{resource.name}</h3>
              <p className="resource-card-description">
                {bookingStatus.isBooked ? (
                  <>
                    <span style={{ 
                      backgroundColor: '#dc2626', 
                      color: 'white', 
                      padding: '4px 8px', 
                      borderRadius: '4px', 
                      fontSize: '12px',
                      fontWeight: 'bold',
                      display: 'inline-block',
                      marginBottom: '8px'
                    }}>
                      BOOKED
                    </span>
                    <br />
                    <span style={{ fontSize: '12px', color: '#666' }}>
                      Booked by: {bookingStatus.bookedBy}
                    </span>
                    <br />
                    {bookingStatus.bookedPeriod}
                  </>
                ) : resource.status === 'OUT_OF_SERVICE' ? (
                  <>
                    <span style={{ 
                      backgroundColor: '#6b7280', 
                      color: 'white', 
                      padding: '4px 8px', 
                      borderRadius: '4px', 
                      fontSize: '12px',
                      fontWeight: 'bold',
                      display: 'inline-block',
                      marginBottom: '8px'
                    }}>
                      OUT OF SERVICE
                    </span>
                    <br />
                    <span style={{ fontSize: '12px', color: '#666' }}>
                      Resource unavailable
                    </span>
                  </>
                ) : (
                  'Available for booking'
                )}
              </p>
              {user?.role !== 'ADMIN' && !bookingStatus.isBooked && resource.status !== 'OUT_OF_SERVICE' && (
                <button className="resource-book-btn" onClick={() => openBookingForm(resource)}>
                  <Plus size={18} />
                  Make Booking
                </button>
              )}
              {user?.role !== 'ADMIN' && bookingStatus.isBooked && bookingStatus.isCurrentUserBooking && (
                <button 
                  className="resource-book-btn" 
                  style={{ backgroundColor: '#dc2626' }}
                  onClick={() => cancelBooking(bookingStatus.booking.id)}
                >
                  Cancel Booking
                </button>
              )}
                          </div>
          );
        })}
      </div>

      {showBookingsList && (
        <div className="bookings-modal-overlay" onClick={() => setShowBookingsList(false)}>
          <div className="bookings-modal" onClick={(e) => e.stopPropagation()}>
            <div className="bookings-modal-header">
              <div>
                <h2>Existing Bookings</h2>
                <p style={{ 
                  margin: '8px 0 0 0', 
                  fontSize: '14px', 
                  color: '#6b7280',
                  fontWeight: '500'
                }}>
                  {user?.role === 'ADMIN' 
                    ? 'Viewing all bookings (Admin access)' 
                    : 'Viewing your bookings only'
                  }
                </p>
              </div>
              <button className="close-modal-btn" onClick={() => setShowBookingsList(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="bookings-list">
              {(() => {
                // Bookings are already filtered by backend based on user role:
                // - Admin sees all bookings
                // - Regular users see only their own bookings
                const userBookings = bookings;
                
                const approvedBookings = userBookings.filter(b => b.status === 'APPROVED');
                const pendingBookings = userBookings.filter(b => b.status === 'PENDING');
                const cancelledBookings = userBookings.filter(b => b.status === 'CANCELLED');
                
                const renderBookingSection = (title, bookings, statusColor) => (
                  <div key={title} style={{ marginBottom: '24px' }}>
                    <h3 style={{ 
                      color: statusColor, 
                      fontSize: '18px', 
                      fontWeight: 'bold', 
                      marginBottom: '12px',
                      borderBottom: `2px solid ${statusColor}`,
                      paddingBottom: '8px'
                    }}>
                      {title} ({bookings.length})
                    </h3>
                    {bookings.length === 0 ? (
                      <div style={{ 
                        padding: '16px', 
                        backgroundColor: '#f9fafb', 
                        borderRadius: '8px', 
                        textAlign: 'center',
                        color: '#6b7280',
                        fontStyle: 'italic'
                      }}>
                        No {title.toLowerCase()} bookings
                      </div>
                    ) : (
                      bookings.map(b => (
                        <div key={b.id} className="booking-item">
                          <div className="booking-item-header">
                            <div className="booking-item-title">
                              <Building2 size={18} className="booking-item-icon" />
                              <h3>{b.resource?.name}</h3>
                            </div>
                            <span className={`booking-status-badge ${getStatusBadge(b.status)}`}>
                              {b.status}
                            </span>
                          </div>
                          <div className="booking-item-details">
                            <div className="booking-detail">
                              <Clock size={16} className="booking-detail-icon" />
                              <span>{formatDate(b.startTime)} - {formatDate(b.endTime)}</span>
                            </div>
                            <div className="booking-detail">
                              <Users size={16} className="booking-detail-icon" />
                              <span>{b.expectedAttendees} attendees</span>
                            </div>
                            <div className="booking-detail">
                              <MapPin size={16} className="booking-detail-icon" />
                              <span>{b.purpose}</span>
                            </div>
                          </div>
                          <div className="booking-item-actions">
                            {user.role === 'ADMIN' && b.status === 'PENDING' && (
                              <>
                                <button className="booking-action-btn approve" onClick={() => decide(b.id, true)}>
                                  <Check size={16} />
                                  Approve
                                </button>
                                <button className="booking-action-btn reject" onClick={() => decide(b.id, false)}>
                                  <X size={16} />
                                  Reject
                                </button>
                              </>
                            )}
                            {(user.role === 'ADMIN' || user.email === b.requestedBy?.email) && b.status !== 'CANCELLED' && (
                              <button className="booking-action-btn cancel" onClick={() => cancelBooking(b.id)}>
                                <Trash2 size={16} />
                                Cancel
                              </button>
                            )}
                            {b.status === 'CANCELLED' && (user.role === 'ADMIN' || user.email === b.requestedBy?.email) && (
                              <button className="booking-action-btn delete" onClick={() => deleteBooking(b.id)}>
                                <Trash2 size={16} />
                                Delete
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                );
                
                return userBookings.length === 0 ? (
                  <div className="bookings-empty">
                    <Calendar size={48} className="bookings-empty-icon" />
                    <p>No bookings found</p>
                  </div>
                ) : (
                  <>
                    {renderBookingSection('Approved', approvedBookings, '#10b981')}
                    {renderBookingSection('Pending', pendingBookings, '#f59e0b')}
                    {renderBookingSection('Cancelled', cancelledBookings, '#ef4444')}
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
