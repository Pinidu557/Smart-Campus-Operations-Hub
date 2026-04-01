package com.sliit.smartcampus.service;

import com.sliit.smartcampus.domain.AppUser;
import com.sliit.smartcampus.dto.AuthUserResponse;
import com.sliit.smartcampus.dto.LoginRequest;
import com.sliit.smartcampus.exception.BadRequestException;
import com.sliit.smartcampus.repository.AppUserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    private final AppUserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(AppUserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public AuthUserResponse login(LoginRequest request) {
        AppUser user = userRepository.findByEmail(request.email())
                .orElseThrow(() -> new BadRequestException("Invalid credentials"));
        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new BadRequestException("Invalid credentials");
        }
        return new AuthUserResponse(user.getId(), user.getFullName(), user.getEmail(), user.getRole().name());
    }
}
