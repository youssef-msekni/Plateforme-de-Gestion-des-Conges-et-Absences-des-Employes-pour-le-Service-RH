package com.rh.conges.service;

import com.rh.conges.dto.AuthResponse;
import com.rh.conges.dto.LoginRequest;

/**
 * Interface du service d'authentification.
 */
public interface AuthService {

    /**
     * Authentifie un utilisateur et retourne un JWT.
     * @param request les identifiants de connexion
     * @return la réponse avec le token et les infos utilisateur
     */
    AuthResponse login(LoginRequest request);
}
