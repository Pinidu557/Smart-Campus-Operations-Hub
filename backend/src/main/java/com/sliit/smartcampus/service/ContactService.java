package com.sliit.smartcampus.service;

import com.sliit.smartcampus.domain.Contact;
import com.sliit.smartcampus.dto.ContactRequest;
import com.sliit.smartcampus.repository.ContactRepository;
import org.springframework.stereotype.Service;

@Service
public class ContactService {
    private final ContactRepository contactRepository;

    public ContactService(ContactRepository contactRepository) {
        this.contactRepository = contactRepository;
    }

    public Contact create(ContactRequest request) {
        Contact contact = new Contact();
        contact.setName(request.name());
        contact.setEmail(request.email());
        contact.setSubject(request.subject());
        contact.setMessage(request.message());
        return contactRepository.save(contact);
    }
}
