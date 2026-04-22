package com.sliit.smartcampus.domain;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
public class Ticket {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional = false)
    private Resource resource;
    @ManyToOne(optional = false)
    private AppUser createdBy;
    @ManyToOne
    private AppUser assignedTo;
    private String title;
    private String category;
    @Column(length = 1200)
    private String description;
    @Enumerated(EnumType.STRING)
    private PriorityLevel priority;
    private String preferredContact;
    @Enumerated(EnumType.STRING)
    private TicketStatus status;
    private LocalDateTime createdAt;
    private String resolutionNotes;
    @Column(length = 10000)
    private String imageAttachment1;
    @Column(length = 10000)
    private String imageAttachment2;
    @Column(length = 10000)
    private String imageAttachment3;

    public Long getId() { return id; }
    public Resource getResource() { return resource; }
    public void setResource(Resource resource) { this.resource = resource; }
    public AppUser getCreatedBy() { return createdBy; }
    public void setCreatedBy(AppUser createdBy) { this.createdBy = createdBy; }
    public AppUser getAssignedTo() { return assignedTo; }
    public void setAssignedTo(AppUser assignedTo) { this.assignedTo = assignedTo; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public PriorityLevel getPriority() { return priority; }
    public void setPriority(PriorityLevel priority) { this.priority = priority; }
    public String getPreferredContact() { return preferredContact; }
    public void setPreferredContact(String preferredContact) { this.preferredContact = preferredContact; }
    public TicketStatus getStatus() { return status; }
    public void setStatus(TicketStatus status) { this.status = status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public String getResolutionNotes() { return resolutionNotes; }
    public void setResolutionNotes(String resolutionNotes) { this.resolutionNotes = resolutionNotes; }
    public String getImageAttachment1() { return imageAttachment1; }
    public void setImageAttachment1(String imageAttachment1) { this.imageAttachment1 = imageAttachment1; }
    public String getImageAttachment2() { return imageAttachment2; }
    public void setImageAttachment2(String imageAttachment2) { this.imageAttachment2 = imageAttachment2; }
    public String getImageAttachment3() { return imageAttachment3; }
    public void setImageAttachment3(String imageAttachment3) { this.imageAttachment3 = imageAttachment3; }
}
