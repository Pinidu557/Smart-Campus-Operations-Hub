package com.sliit.smartcampus.service;

import com.sliit.smartcampus.domain.Resource;
import com.sliit.smartcampus.domain.ResourceStatus;
import com.sliit.smartcampus.dto.ResourceRequest;
import com.sliit.smartcampus.exception.NotFoundException;
import com.sliit.smartcampus.repository.ResourceRepository;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class ResourceService {
    private final ResourceRepository repository;
    public ResourceService(ResourceRepository repository) { this.repository = repository; }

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
        return repository.save(map(resource, request));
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
}
