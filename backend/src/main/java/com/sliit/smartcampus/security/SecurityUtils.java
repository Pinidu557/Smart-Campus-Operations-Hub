package com.sliit.smartcampus.security;

import com.sliit.smartcampus.domain.AppUser;
import com.sliit.smartcampus.repository.AppUserRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

public class SecurityUtils {

    public static AppUser getCurrentUser(AppUserRepository userRepository) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated()) {
            throw new RuntimeException("User not authenticated");
        }

        System.out.println("Authentication principal type: " + authentication.getPrincipal().getClass().getName());
        System.out.println("Authentication name: " + authentication.getName());

        // Handle OAuth2 authentication
        if (authentication.getPrincipal() instanceof OAuth2User oauth2User) {
            String email = oauth2User.getAttribute("email");
            System.out.println("OAuth2 user, email: " + email);
            return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        }

        // Handle regular authentication (for backward compatibility)
        if (authentication.getPrincipal() instanceof AppUser appUser) {
            System.out.println("AppUser principal, email: " + appUser.getEmail() + ", id: " + appUser.getId());
            return appUser;
        }

        // Handle X-User-Email header for regular login (when SecurityContext is not set up)
        ServletRequestAttributes attrs = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        if (attrs != null) {
            HttpServletRequest request = attrs.getRequest();
            String userEmail = request.getHeader("X-User-Email");
            if (userEmail != null && !userEmail.isEmpty()) {
                System.out.println("Using X-User-Email header: " + userEmail);
                return userRepository.findByEmail(userEmail)
                    .orElseThrow(() -> new RuntimeException("User not found"));
            }
        }

        // Handle email-based authentication (X-User-Email header fallback)
        String email = authentication.getName();
        System.out.println("Fallback to authentication.getName(), email: " + email);
        if (email != null) {
            return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        }

        throw new RuntimeException("Unable to determine current user");
    }
}
