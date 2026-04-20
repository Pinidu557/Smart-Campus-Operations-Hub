package com.sliit.smartcampus.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "notification_preferences")
public class NotificationPreference {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "user_id")
    private AppUser user;

    @Column(name = "booking_enabled")
    private boolean bookingEnabled = true;
    
    @Column(name = "ticket_status_enabled")
    private boolean ticketStatusEnabled = true;
    
    @Column(name = "comment_enabled")
    private boolean commentEnabled = true;

    public NotificationPreference() {}

    public NotificationPreference(AppUser user) {
        this.user = user;
    }

    public Long getId() { return id; }
    public AppUser getUser() { return user; }
    public void setUser(AppUser user) { this.user = user; }
    public boolean isBookingEnabled() { return bookingEnabled; }
    public void setBookingEnabled(boolean bookingEnabled) { this.bookingEnabled = bookingEnabled; }
    public boolean isTicketStatusEnabled() { return ticketStatusEnabled; }
    public void setTicketStatusEnabled(boolean ticketStatusEnabled) { this.ticketStatusEnabled = ticketStatusEnabled; }
    public boolean isCommentEnabled() { return commentEnabled; }
    public void setCommentEnabled(boolean commentEnabled) { this.commentEnabled = commentEnabled; }
}
