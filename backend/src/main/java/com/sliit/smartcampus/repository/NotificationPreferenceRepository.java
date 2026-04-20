package com.sliit.smartcampus.repository;

import com.sliit.smartcampus.domain.AppUser;
import com.sliit.smartcampus.domain.NotificationPreference;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NotificationPreferenceRepository extends JpaRepository<NotificationPreference, Long> {
    Optional<NotificationPreference> findByUser(AppUser user);
}
