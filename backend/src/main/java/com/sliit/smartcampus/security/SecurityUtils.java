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
        
        // Handle OAuth2 authentication
        if (authentication.getPrincipal() instanceof OAuth2User oauth2User) {
            String email = oauth2User.getAttribute("email");
            return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        }
        
        // Handle regular authentication (for backward compatibility)
        if (authentication.getPrincipal() instanceof AppUser appUser) {
            return appUser;
        }
        
        // Handle email-based authentication (X-User-Email header fallback)
        String email = authentication.getName();
        if (email != null) {
            return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        }
        
        throw new RuntimeException("Unable to determine current user");
    }
}
