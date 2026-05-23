package com.rh.conges.service.impl;

import com.rh.conges.dto.AuthResponse;
import com.rh.conges.dto.LoginRequest;
import com.rh.conges.entity.Utilisateur;
import com.rh.conges.repository.UtilisateurRepository;
import com.rh.conges.security.JwtUtils;
import com.rh.conges.service.AuthService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

/**
 * Implémentation du service d'authentification.
 * Délègue l'authentification à Spring Security puis génère un JWT.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AuthServiceImpl implements AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtUtils jwtUtils;
    private final UtilisateurRepository utilisateurRepository;

    @Override
    public AuthResponse login(LoginRequest request) {
        // Authentification via Spring Security
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);

        // Génération du token JWT
        String jwt = jwtUtils.generateJwtToken(authentication);

        // Récupération de l'utilisateur pour enrichir la réponse
        Utilisateur utilisateur = utilisateurRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        log.info("Connexion réussie pour : {} [{}]", utilisateur.getEmail(), utilisateur.getRole());

        return AuthResponse.builder()
                .token(jwt)
                .type("Bearer")
                .id(utilisateur.getId())
                .nom(utilisateur.getNom())
                .prenom(utilisateur.getPrenom())
                .email(utilisateur.getEmail())
                .role(utilisateur.getRole().name())
                .statut(utilisateur.getStatut().name())
                .build();
    }
}
