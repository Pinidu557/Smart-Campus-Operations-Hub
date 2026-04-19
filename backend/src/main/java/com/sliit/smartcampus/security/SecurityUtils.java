package com.sliit.smartcampus.security;

import com.sliit.smartcampus.domain.AppUser;
import com.sliit.smartcampus.repository.AppUserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.core.user.OAuth2User;

public class SecurityUtils {

    public static AppUser getCurrentUser(AppUserRepository userRepository) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new RuntimeException("User not authenticated");
        }

        Object principal = authentication.getPrincipal();

        if (principal instanceof OAuth2User) {
            OAuth2User oauth2User = (OAuth2User) principal;
            String email = oauth2User.getAttribute("email");
            return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + email));
        } else if (principal instanceof AppUser) {
            return (AppUser) principal;
        } else {
            throw new RuntimeException("Unknown principal type: " + principal.getClass());
        }
    }
}
