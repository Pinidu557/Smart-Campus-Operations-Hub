package com.sliit.smartcampus.service;

import com.sliit.smartcampus.domain.*;
import com.sliit.smartcampus.dto.AssignTicketRequest;
import com.sliit.smartcampus.dto.CommentRequest;
import com.sliit.smartcampus.dto.TicketRequest;
import com.sliit.smartcampus.dto.TicketStatusRequest;
import com.sliit.smartcampus.exception.BadRequestException;
import com.sliit.smartcampus.exception.NotFoundException;
import com.sliit.smartcampus.repository.*;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class TicketService {
    private final TicketRepository ticketRepository;
    private final ResourceRepository resourceRepository;
    private final AppUserRepository userRepository;
    private final TicketCommentRepository commentRepository;
    private final NotificationService notificationService;

    public TicketService(TicketRepository ticketRepository, ResourceRepository resourceRepository, AppUserRepository userRepository, TicketCommentRepository commentRepository, NotificationService notificationService) {
        this.ticketRepository = ticketRepository;
        this.resourceRepository = resourceRepository;
        this.userRepository = userRepository;
        this.commentRepository = commentRepository;
        this.notificationService = notificationService;
    }

    public List<Ticket> getTickets(AppUser currentUser) {
        System.out.println("Getting tickets for user: " + currentUser.getEmail() + ", role: " + currentUser.getRole() + ", id: " + currentUser.getId());
        if (currentUser.getRole() == Role.ADMIN || currentUser.getRole() == Role.TECHNICIAN) return ticketRepository.findAll();
        List<Ticket> userTickets = ticketRepository.findByCreatedBy(currentUser);
        System.out.println("Found " + userTickets.size() + " tickets for user " + currentUser.getEmail());
        return userTickets;
    }

    public Ticket create(TicketRequest request, AppUser currentUser) {
        Ticket ticket = new Ticket();
        ticket.setResource(resourceRepository.findById(request.resourceId()).orElseThrow(() -> new NotFoundException("Resource not found")));
        ticket.setCreatedBy(currentUser);
        ticket.setTitle(request.title());
        ticket.setCategory(request.category());
        ticket.setDescription(request.description());
        ticket.setPriority(request.priority());
        ticket.setPreferredContact(request.preferredContact());
        ticket.setStatus(TicketStatus.OPEN);
        ticket.setCreatedAt(LocalDateTime.now());
        ticket.setImageAttachment1(request.imageAttachment1());
        ticket.setImageAttachment2(request.imageAttachment2());
        ticket.setImageAttachment3(request.imageAttachment3());
        return ticketRepository.save(ticket);
    }

    public Ticket assign(Long id, AssignTicketRequest request) {
        Ticket ticket = findTicket(id);
        AppUser technician = userRepository.findById(request.technicianUserId()).orElseThrow(() -> new NotFoundException("Technician not found"));
        ticket.setAssignedTo(technician);
        Ticket saved = ticketRepository.save(ticket);
        notificationService.notify(technician, "Ticket #" + saved.getId() + " was assigned to you");
        return saved;
    }

    public Ticket updateStatus(Long id, TicketStatusRequest request) {
        Ticket ticket = findTicket(id);
        ticket.setStatus(request.status());
        ticket.setResolutionNotes(request.resolutionNotes());
        Ticket saved = ticketRepository.save(ticket);
        notificationService.notify(saved.getCreatedBy(), "Ticket #" + saved.getId() + " status changed to " + saved.getStatus(), NotificationService.NotificationType.TICKET_STATUS);
        return saved;
    }

    public Ticket update(Long id, TicketRequest request, AppUser currentUser) {
        Ticket ticket = findTicket(id);
        if (!ticket.getCreatedBy().getId().equals(currentUser.getId()) && currentUser.getRole() != Role.ADMIN) {
            throw new BadRequestException("Only the ticket creator can edit this ticket");
        }
        ticket.setResource(resourceRepository.findById(request.resourceId()).orElseThrow(() -> new NotFoundException("Resource not found")));
        ticket.setTitle(request.title());
        ticket.setCategory(request.category());
        ticket.setDescription(request.description());
        ticket.setPriority(request.priority());
        ticket.setPreferredContact(request.preferredContact());
        if (request.imageAttachment1() != null) ticket.setImageAttachment1(request.imageAttachment1());
        if (request.imageAttachment2() != null) ticket.setImageAttachment2(request.imageAttachment2());
        if (request.imageAttachment3() != null) ticket.setImageAttachment3(request.imageAttachment3());
        return ticketRepository.save(ticket);
    }

    public List<TicketComment> getComments(Long ticketId) { findTicket(ticketId); return commentRepository.findByTicketId(ticketId); }

    public TicketComment addComment(Long ticketId, CommentRequest request, AppUser currentUser) {
        Ticket ticket = findTicket(ticketId);
        TicketComment comment = new TicketComment();
        comment.setTicket(ticket);
        comment.setAuthor(currentUser);
        comment.setContent(request.content());
        comment.setCreatedAt(LocalDateTime.now());
        TicketComment saved = commentRepository.save(comment);
        notificationService.notify(ticket.getCreatedBy(), "New comment on ticket #" + ticket.getId(), NotificationService.NotificationType.COMMENT);
        return saved;
    }

    public TicketComment updateComment(Long ticketId, Long commentId, CommentRequest request, AppUser currentUser) {
        findTicket(ticketId);
        TicketComment comment = commentRepository.findById(commentId).orElseThrow(() -> new NotFoundException("Comment not found"));
        if (!comment.getAuthor().getId().equals(currentUser.getId())) {
            throw new BadRequestException("Only the author can edit this comment");
        }
        comment.setContent(request.content());
        return commentRepository.save(comment);
    }

    public void deleteComment(Long ticketId, Long commentId, AppUser currentUser) {
        findTicket(ticketId);
        TicketComment comment = commentRepository.findById(commentId).orElseThrow(() -> new NotFoundException("Comment not found"));
        if (!comment.getAuthor().getId().equals(currentUser.getId()) && currentUser.getRole() != Role.ADMIN) {
            throw new BadRequestException("You cannot delete this comment");
        }
        commentRepository.delete(comment);
    }

    public void delete(Long id, AppUser currentUser) {
        Ticket ticket = findTicket(id);
        if (!ticket.getCreatedBy().getId().equals(currentUser.getId()) && currentUser.getRole() != Role.ADMIN) {
            throw new BadRequestException("Only the ticket creator can delete this ticket");
        }
        if (ticket.getStatus() != TicketStatus.OPEN) {
            throw new BadRequestException("Only open tickets can be deleted");
        }
        ticketRepository.delete(ticket);
    }

    private Ticket findTicket(Long id) { return ticketRepository.findById(id).orElseThrow(() -> new NotFoundException("Ticket not found")); }
}
