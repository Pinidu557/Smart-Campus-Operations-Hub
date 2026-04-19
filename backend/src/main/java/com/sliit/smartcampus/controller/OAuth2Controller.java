package com.sliit.smartcampus.controller;

import com.sliit.smartcampus.domain.AppUser;
import com.sliit.smartcampus.domain.Role;
import com.sliit.smartcampus.repository.AppUserRepository;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.view.RedirectView;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@RestController
@RequestMapping("/api/auth/oauth2")
public class OAuth2Controller {

    private final AppUserRepository userRepository;

    public OAuth2Controller(AppUserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/success")
    public RedirectView oauth2Success(@AuthenticationPrincipal OAuth2User oauth2User) {
        if (oauth2User == null) {
            RedirectView redirectView = new RedirectView();
            redirectView.setUrl("http://localhost:5173/login?error=oauth2_failed");
            return redirectView;
        }

        String email = oauth2User.getAttribute("email");
        String name = oauth2User.getAttribute("name");
        String picture = oauth2User.getAttribute("picture");
        String googleId = oauth2User.getAttribute("sub");

        // Find or create user
        AppUser user = userRepository.findByEmail(email).orElseGet(() -> {
            AppUser newUser = new AppUser();
            newUser.setEmail(email);
            newUser.setFullName(name);
            newUser.setProvider("GOOGLE");
            newUser.setProviderId(googleId);
            newUser.setImageUrl(picture);
            newUser.setRole(Role.USER); // Default role for OAuth2 users
            return userRepository.save(newUser);
        });

        // Update user info if needed
        if (!"GOOGLE".equals(user.getProvider())) {
            user.setProvider("GOOGLE");
            user.setProviderId(googleId);
            user.setImageUrl(picture);
            user = userRepository.save(user);
        }

        // Redirect to frontend with user data
        String userData = String.format("{\"id\":%d,\"fullName\":\"%s\",\"email\":\"%s\",\"role\":\"%s\"}",
            user.getId(),
            user.getFullName(),
            user.getEmail(),
            user.getRole().name()
        );

        String encodedUserData = URLEncoder.encode(userData, StandardCharsets.UTF_8);
        RedirectView redirectView = new RedirectView();
        redirectView.setUrl("http://localhost:5173/login?oauth2_success=true&user=" + encodedUserData);
        return redirectView;
    }

    @GetMapping("/failure")
    public RedirectView oauth2Failure() {
        RedirectView redirectView = new RedirectView();
        redirectView.setUrl("http://localhost:5173/login?error=oauth2_failed");
        return redirectView;
    }
}
