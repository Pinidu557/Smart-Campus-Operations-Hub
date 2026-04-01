package com.sliit.smartcampus.repository;
import com.sliit.smartcampus.domain.*;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
public interface TicketRepository extends JpaRepository<Ticket, Long> {
  List<Ticket> findByCreatedBy(AppUser user);
}
