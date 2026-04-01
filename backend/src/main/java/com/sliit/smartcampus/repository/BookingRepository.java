package com.sliit.smartcampus.repository;
import com.sliit.smartcampus.domain.*;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
public interface BookingRepository extends JpaRepository<Booking, Long> {
  List<Booking> findByRequestedBy(AppUser user);
  List<Booking> findByResourceId(Long resourceId);
  List<Booking> findByResourceIdAndStatusIn(Long resourceId, List<BookingStatus> statuses);
}
