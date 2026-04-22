package com.sliit.smartcampus.service;

import com.sliit.smartcampus.domain.Booking;
import com.sliit.smartcampus.domain.BookingStatus;
import com.sliit.smartcampus.domain.Resource;
import com.sliit.smartcampus.domain.ResourceStatus;
import com.sliit.smartcampus.dto.ResourceRequest;
import com.sliit.smartcampus.exception.NotFoundException;
import com.sliit.smartcampus.repository.BookingRepository;
import com.sliit.smartcampus.repository.ResourceRepository;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class ResourceService {
    private final ResourceRepository repository;
    private final BookingRepository bookingRepository;
    
    public ResourceService(ResourceRepository repository, BookingRepository bookingRepository) { 
        this.repository = repository; 
        this.bookingRepository = bookingRepository;
    }

    public List<Resource> findAll() { return repository.findAll(); }
    
    public List<Resource> findByFilters(String search, String type, String location, Integer minCapacity, ResourceStatus status) {
        return repository.findByFilters(search, type, location, minCapacity, status);
    }
    
    public Resource findById(Long id) { return repository.findById(id).orElseThrow(() -> new NotFoundException("Resource not found")); }

    public Resource create(ResourceRequest request) {
        Resource resource = map(new Resource(), request);
        return repository.save(resource);
    }

    public Resource update(Long id, ResourceRequest request) {
        Resource resource = findById(id);
        ResourceStatus oldStatus = resource.getStatus();
        
        Resource updatedResource = repository.save(map(resource, request));
        
        // If resource status changed to OUT_OF_SERVICE, update existing bookings
        if (oldStatus != ResourceStatus.OUT_OF_SERVICE && updatedResource.getStatus() == ResourceStatus.OUT_OF_SERVICE) {
            updateBookingsForOutOfServiceResource(updatedResource.getId());
        }
        
        return updatedResource;
    }

    public void delete(Long id) { repository.delete(findById(id)); }

    private Resource map(Resource resource, ResourceRequest request) {
        resource.setName(request.name());
        resource.setType(request.type());
        resource.setCapacity(request.capacity());
        resource.setLocation(request.location());
        resource.setAvailabilityWindow(request.availabilityWindow());
        resource.setStatus(request.status());
        return resource;
    }
    
    private void updateBookingsForOutOfServiceResource(Long resourceId) {
        List<Booking> activeBookings = bookingRepository.findByResourceIdAndStatusIn(
            resourceId, 
            List.of(BookingStatus.PENDING, BookingStatus.APPROVED)
        );
        
        for (Booking booking : activeBookings) {
            booking.setStatus(BookingStatus.CANCELLED);
            booking.setDecisionReason("Resource marked as out of service");
            bookingRepository.save(booking);
        }
    }
}
