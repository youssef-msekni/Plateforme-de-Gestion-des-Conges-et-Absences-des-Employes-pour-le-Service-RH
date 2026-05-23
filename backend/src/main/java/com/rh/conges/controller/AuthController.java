package com.rh.conges.controller;

import com.rh.conges.dto.AuthResponse;
import com.rh.conges.dto.LoginRequest;
import com.rh.conges.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Contrôleur REST pour l'authentification.
 * Endpoint public, accessible sans token JWT.
 *
 * POST /api/auth/login → Connexion et obtention du JWT
 */
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    /**
     * Authentifie un utilisateur et retourne un token JWT.
     * @param request email + password
     * @return JWT + infos utilisateur
     */
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }
}
