package com.sliit.smartcampus.config;

import com.sliit.smartcampus.domain.*;
import com.sliit.smartcampus.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {
    @Bean
    CommandLineRunner seedData(AppUserRepository userRepository, ResourceRepository resourceRepository, PasswordEncoder encoder) {
        return args -> {
            if (userRepository.count() == 0) {
                userRepository.save(new AppUser("admin@campus.local", encoder.encode("admin123"), "Campus Admin", Role.ADMIN));
                userRepository.save(new AppUser("user@campus.local", encoder.encode("user123"), "Student User", Role.USER));
                userRepository.save(new AppUser("tech@campus.local", encoder.encode("tech123"), "Technician Staff", Role.TECHNICIAN));
            }

            // Backward compatibility for old rows created before UserStatus was introduced.
            userRepository.findAll().forEach(user -> {
                if (user.getStatus() == null) {
                    user.setStatus(UserStatus.ACTIVE);
                    userRepository.save(user);
                }
            });

            if (resourceRepository.count() == 0) {
                Resource r1 = new Resource();
                r1.setName("Main Lecture Hall A"); r1.setType(ResourceType.LECTURE_HALL); r1.setCapacity(180); r1.setLocation("Block A"); r1.setAvailabilityWindow("08:00-18:00"); r1.setStatus(ResourceStatus.ACTIVE);
                Resource r2 = new Resource();
                r2.setName("AI Lab 02"); r2.setType(ResourceType.LAB); r2.setCapacity(40); r2.setLocation("Innovation Centre"); r2.setAvailabilityWindow("09:00-17:00"); r2.setStatus(ResourceStatus.ACTIVE);
                Resource r3 = new Resource();
                r3.setName("Projector PX-11"); r3.setType(ResourceType.EQUIPMENT); r3.setCapacity(1); r3.setLocation("Stores Room"); r3.setAvailabilityWindow("08:00-16:00"); r3.setStatus(ResourceStatus.OUT_OF_SERVICE);
                resourceRepository.save(r1); resourceRepository.save(r2); resourceRepository.save(r3);
            }
        };
    }
}
