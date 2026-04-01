package com.sliit.smartcampus.repository;
import com.sliit.smartcampus.domain.*;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
public interface TicketCommentRepository extends JpaRepository<TicketComment, Long> {
  List<TicketComment> findByTicketId(Long ticketId);
}
