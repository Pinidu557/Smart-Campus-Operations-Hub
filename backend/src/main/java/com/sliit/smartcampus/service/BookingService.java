package com.sliit.smartcampus.service;

import com.sliit.smartcampus.domain.*;
import com.sliit.smartcampus.dto.BookingDecisionRequest;
import com.sliit.smartcampus.dto.BookingRequest;
import com.sliit.smartcampus.exception.BadRequestException;
import com.sliit.smartcampus.exception.NotFoundException;
import com.sliit.smartcampus.repository.AppUserRepository;
import com.sliit.smartcampus.repository.BookingRepository;
import com.sliit.smartcampus.repository.ResourceRepository;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class BookingService {
    private final BookingRepository bookingRepository;
    private final ResourceRepository resourceRepository;
    private final AppUserRepository userRepository;
    private final NotificationService notificationService;

    public BookingService(BookingRepository bookingRepository, ResourceRepository resourceRepository, AppUserRepository userRepository, NotificationService notificationService) {
        this.bookingRepository = bookingRepository;
        this.resourceRepository = resourceRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    public List<Booking> getBookings(AppUser currentUser) {
        // Enhanced security validation
        if (currentUser == null) {
            throw new RuntimeException("User not authenticated - null user detected");
        }
        
        if (currentUser.getRole() == Role.ADMIN) {
            return bookingRepository.findAll();
        }
        
        // For regular users, only return their own bookings
        return bookingRepository.findByRequestedBy(currentUser);
    }

    public Booking create(BookingRequest request, AppUser currentUser) {
        if (request.endTime().isBefore(request.startTime()) || request.endTime().isEqual(request.startTime())) {
            throw new BadRequestException("End time must be after start time");
        }
        Resource resource = resourceRepository.findById(request.resourceId())
                .orElseThrow(() -> new NotFoundException("Resource not found"));
        
        // Check if resource is available for booking
        if (resource.getStatus() == ResourceStatus.OUT_OF_SERVICE) {
            throw new BadRequestException("Resource is out of service and cannot be booked");
        }
        
        List<Booking> approvedOrPending = bookingRepository.findByResourceIdAndStatusIn(resource.getId(), List.of(BookingStatus.PENDING, BookingStatus.APPROVED));
        boolean overlaps = approvedOrPending.stream().anyMatch(existing ->
                request.startTime().isBefore(existing.getEndTime()) && request.endTime().isAfter(existing.getStartTime()));
        if (overlaps) throw new BadRequestException("Booking conflict detected for selected resource and time range");

        Booking booking = new Booking();
        booking.setResource(resource);
        booking.setRequestedBy(currentUser);
        booking.setStartTime(request.startTime());
        booking.setEndTime(request.endTime());
        booking.setPurpose(request.purpose());
        booking.setExpectedAttendees(request.expectedAttendees());
        booking.setStatus(BookingStatus.PENDING);
        Booking saved = bookingRepository.save(booking);
        notificationService.notify(saved.getRequestedBy(), "Booking #" + saved.getId() + " submitted successfully - pending approval");
        return saved;
    }

    public Booking decide(Long id, BookingDecisionRequest request) {
        Booking booking = bookingRepository.findById(id).orElseThrow(() -> new NotFoundException("Booking not found"));
        booking.setStatus(request.approved() ? BookingStatus.APPROVED : BookingStatus.REJECTED);
        booking.setDecisionReason(request.reason());
        Booking saved = bookingRepository.save(booking);
        String statusMessage = request.approved() ? "APPROVED" : "REJECTED";
        String notificationMessage = "Your booking #" + saved.getId() + " has been " + statusMessage;
        if (request.reason() != null && !request.reason().isEmpty()) {
            notificationMessage += ". Reason: " + request.reason();
        }
        notificationService.notify(saved.getRequestedBy(), notificationMessage, NotificationService.NotificationType.BOOKING);
        return saved;
    }

    public Booking cancel(Long id, AppUser currentUser) {
        Booking booking = bookingRepository.findById(id).orElseThrow(() -> new NotFoundException("Booking not found"));
        if (!booking.getRequestedBy().getId().equals(currentUser.getId()) && currentUser.getRole() != Role.ADMIN) {
            throw new BadRequestException("You cannot cancel this booking");
        }
        booking.setStatus(BookingStatus.CANCELLED);
        Booking saved = bookingRepository.save(booking);
        notificationService.notify(saved.getRequestedBy(), "Booking #" + saved.getId() + " was cancelled");
        return saved;
    }

    public void delete(Long id, AppUser currentUser) {
        Booking booking = bookingRepository.findById(id).orElseThrow(() -> new NotFoundException("Booking not found"));
        
        // Only allow deletion of cancelled bookings
        if (booking.getStatus() != BookingStatus.CANCELLED) {
            throw new BadRequestException("Only cancelled bookings can be deleted");
        }
        
        // Only admin or the booking owner can delete
        if (!booking.getRequestedBy().getId().equals(currentUser.getId()) && currentUser.getRole() != Role.ADMIN) {
            throw new BadRequestException("You cannot delete this booking");
        }
        
        bookingRepository.delete(booking);
    }
}
