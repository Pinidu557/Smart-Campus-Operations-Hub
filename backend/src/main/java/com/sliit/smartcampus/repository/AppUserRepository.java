package com.sliit.smartcampus.repository;
import com.sliit.smartcampus.domain.AppUser;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
public interface AppUserRepository extends JpaRepository<AppUser, Long> { Optional<AppUser> findByEmail(String email); }
