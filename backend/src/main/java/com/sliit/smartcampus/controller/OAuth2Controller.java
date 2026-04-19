package com.sliit.smartcampus.controller;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.servlet.view.RedirectView;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@Controller
public class OAuth2Controller {

    @GetMapping("/api/auth/oauth2/success")
    public RedirectView oauth2Success(@AuthenticationPrincipal OAuth2User oauth2User) {
        String email = oauth2User.getAttribute("email");
        String name = oauth2User.getAttribute("name");
        String picture = oauth2User.getAttribute("picture");

        String userData = String.format("{\"email\":\"%s\",\"name\":\"%s\",\"picture\":\"%s\"}", 
            email, name, picture);
        
        String encodedUserData = URLEncoder.encode(userData, StandardCharsets.UTF_8);
        
        RedirectView redirectView = new RedirectView();
        redirectView.setUrl("http://localhost:5173/login?oauth2_success=true&user=" + encodedUserData);
        return redirectView;
    }

    @GetMapping("/api/auth/oauth2/failure")
    public RedirectView oauth2Failure(@RequestParam(required = false) String error) {
        RedirectView redirectView = new RedirectView();
        redirectView.setUrl("http://localhost:5173/login?oauth2_error=true&error=" + 
            (error != null ? URLEncoder.encode(error, StandardCharsets.UTF_8) : "authentication_failed"));
        return redirectView;
    }
}
