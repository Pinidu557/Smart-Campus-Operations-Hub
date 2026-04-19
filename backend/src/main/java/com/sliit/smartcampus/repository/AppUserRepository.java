package com.sliit.smartcampus.repository;
import com.sliit.smartcampus.domain.AppUser;
import com.sliit.smartcampus.domain.Role;
import com.sliit.smartcampus.domain.UserStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AppUserRepository extends JpaRepository<AppUser, Long> {
    Optional<AppUser> findByEmail(String email);
    
    List<AppUser> findByRole(Role role);
    
    List<AppUser> findByStatus(UserStatus status);
    
    List<AppUser> findByRoleAndStatus(Role role, UserStatus status);
    
    @Query("SELECT u FROM AppUser u WHERE LOWER(u.fullName) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%'))")
    List<AppUser> searchUsers(@Param("search") String search);
    
    @Query("SELECT u FROM AppUser u WHERE (LOWER(u.fullName) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%'))) AND (:role IS NULL OR u.role = :role)")
    List<AppUser> searchUsersByRole(@Param("search") String search, @Param("role") Role role);
    
    @Query("SELECT u FROM AppUser u WHERE (LOWER(u.fullName) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%'))) AND (:status IS NULL OR u.status = :status)")
    List<AppUser> searchUsersByStatus(@Param("search") String search, @Param("status") UserStatus status);
    
    @Query("SELECT u FROM AppUser u WHERE (LOWER(u.fullName) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%'))) AND (:role IS NULL OR u.role = :role) AND (:status IS NULL OR u.status = :status)")
    List<AppUser> searchUsersByRoleAndStatus(@Param("search") String search, @Param("role") Role role, @Param("status") UserStatus status);
}
