package com.sliit.smartcampus.repository;

import com.sliit.smartcampus.domain.Contact;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ContactRepository extends JpaRepository<Contact, Long> {
}
