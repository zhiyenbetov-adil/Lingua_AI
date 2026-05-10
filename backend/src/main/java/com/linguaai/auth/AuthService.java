package com.linguaai.auth;

import com.linguaai.auth.AuthDtos.AuthResponse;
import com.linguaai.auth.AuthDtos.LoginRequest;
import com.linguaai.auth.AuthDtos.RegisterRequest;
import com.linguaai.auth.AuthDtos.UserResponse;
import com.linguaai.user.AppUser;
import com.linguaai.user.AppUserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {
    public static final String DEMO_EMAIL = "demo@linguaai.com";
    public static final String DEMO_PASSWORD = "demo123";
    private static final String DEFAULT_AVATAR = "elephant-blue";

    private final AppUserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        if (users.existsByEmail(email)) {
            throw new IllegalArgumentException("Email already registered");
        }
        AppUser user = users.save(new AppUser(request.name().trim(), email, passwordEncoder.encode(request.password()),
                sanitizeAvatar(request.avatar())));
        return authResponse(user);
    }

    public AuthResponse login(LoginRequest request) {
        AppUser user = users.findByEmail(request.email().trim().toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password"));
        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid email or password");
        }
        return authResponse(user);
    }

    @Transactional
    public AuthResponse demoLogin() {
        AppUser user = users.findByEmail(DEMO_EMAIL)
                .orElseGet(() -> users.save(new AppUser("Demo Student", DEMO_EMAIL, passwordEncoder.encode(DEMO_PASSWORD), DEFAULT_AVATAR)));
        return authResponse(user);
    }

    public UserResponse me(AppUser user) {
        return new UserResponse(user.getId(), user.getName(), user.getEmail(), user.getAvatar());
    }

    private AuthResponse authResponse(AppUser user) {
        return new AuthResponse(jwtService.issueToken(user.getId(), user.getEmail()), me(user));
    }

    private String sanitizeAvatar(String avatar) {
        if (avatar == null || avatar.isBlank()) {
            return DEFAULT_AVATAR;
        }
        return avatar.trim().replaceAll("[^a-z0-9_-]", "").toLowerCase();
    }
}
