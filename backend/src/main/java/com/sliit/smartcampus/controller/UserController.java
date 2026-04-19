package com.sliit.smartcampus.controller;

import com.sliit.smartcampus.domain.AppUser;
import com.sliit.smartcampus.domain.Role;
import com.sliit.smartcampus.domain.UserStatus;
import com.sliit.smartcampus.repository.AppUserRepository;
import com.sliit.smartcampus.security.SecurityUtils;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final AppUserRepository userRepository;

    public UserController(AppUserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser() {
        AppUser currentUser = SecurityUtils.getCurrentUser(userRepository);
        return ResponseEntity.ok(currentUser);
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getAllUsers(
            @RequestParam(required = false, value = "search") String search,
            @RequestParam(required = false, value = "role") Role role,
            @RequestParam(required = false, value = "status") UserStatus status) {
        List<AppUser> users;
        
        if (search != null && !search.isEmpty()) {
            if (role != null && status != null) {
                users = userRepository.searchUsersByRoleAndStatus(search, role, status);
            } else if (role != null) {
                users = userRepository.searchUsersByRole(search, role);
            } else if (status != null) {
                users = userRepository.searchUsersByStatus(search, status);
            } else {
                users = userRepository.searchUsers(search);
            }
        } else if (role != null && status != null) {
            users = userRepository.findByRoleAndStatus(role, status);
        } else if (role != null) {
            users = userRepository.findByRole(role);
        } else if (status != null) {
            users = userRepository.findByStatus(status);
        } else {
            users = userRepository.findAll();
        }
        
        return ResponseEntity.ok(users);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getUserById(@PathVariable(value = "id") Long id) {
        AppUser user = userRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(user);
    }

    @PatchMapping("/{id}/role")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateUserRole(@PathVariable(value = "id") Long id, @RequestBody RoleUpdateRequest request) {
        AppUser user = userRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("User not found"));
        user.setRole(request.getRole());
        userRepository.save(user);
        return ResponseEntity.ok(user);
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateUserStatus(@PathVariable(value = "id") Long id, @RequestBody StatusUpdateRequest request) {
        AppUser user = userRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("User not found"));
        user.setStatus(request.getStatus());
        userRepository.save(user);
        return ResponseEntity.ok(user);
    }

    @GetMapping("/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getUserStats() {
        List<AppUser> allUsers = userRepository.findAll();
        long totalUsers = allUsers.size();
        long activeUsers = allUsers.stream().filter(u -> u.getStatus() == UserStatus.ACTIVE).count();
        long blockedUsers = allUsers.stream().filter(u -> u.getStatus() == UserStatus.BLOCKED).count();
        long deactivatedUsers = allUsers.stream().filter(u -> u.getStatus() == UserStatus.DEACTIVATED).count();
        long adminCount = allUsers.stream().filter(u -> u.getRole() == Role.ADMIN).count();
        long technicianCount = allUsers.stream().filter(u -> u.getRole() == Role.TECHNICIAN).count();
        long userCount = allUsers.stream().filter(u -> u.getRole() == Role.USER).count();
        
        return ResponseEntity.ok(new UserStats(
            totalUsers, activeUsers, blockedUsers, deactivatedUsers,
            adminCount, technicianCount, userCount
        ));
    }

    public static class RoleUpdateRequest {
        private Role role;

        public Role getRole() {
            return role;
        }

        public void setRole(Role role) {
            this.role = role;
        }
    }

    public static class StatusUpdateRequest {
        private UserStatus status;

        public UserStatus getStatus() {
            return status;
        }

        public void setStatus(UserStatus status) {
            this.status = status;
        }
    }

    public static class UserStats {
        private long totalUsers;
        private long activeUsers;
        private long blockedUsers;
        private long deactivatedUsers;
        private long adminCount;
        private long technicianCount;
        private long userCount;

        public UserStats(long totalUsers, long activeUsers, long blockedUsers, long deactivatedUsers,
                       long adminCount, long technicianCount, long userCount) {
            this.totalUsers = totalUsers;
            this.activeUsers = activeUsers;
            this.blockedUsers = blockedUsers;
            this.deactivatedUsers = deactivatedUsers;
            this.adminCount = adminCount;
            this.technicianCount = technicianCount;
            this.userCount = userCount;
        }

        public long getTotalUsers() { return totalUsers; }
        public long getActiveUsers() { return activeUsers; }
        public long getBlockedUsers() { return blockedUsers; }
        public long getDeactivatedUsers() { return deactivatedUsers; }
        public long getAdminCount() { return adminCount; }
        public long getTechnicianCount() { return technicianCount; }
        public long getUserCount() { return userCount; }
    }
}
