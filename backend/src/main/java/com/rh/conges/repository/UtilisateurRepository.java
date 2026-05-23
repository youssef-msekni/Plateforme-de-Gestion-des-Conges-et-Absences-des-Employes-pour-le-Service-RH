package com.rh.conges.repository;

import com.rh.conges.entity.Utilisateur;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

/**
 * Repository JPA pour l'entité Utilisateur.
 * Fournit les opérations CRUD de base et des méthodes de recherche métier.
 */
@Repository
public interface UtilisateurRepository extends JpaRepository<Utilisateur, UUID> {

    /** Recherche un utilisateur par son email (pour l'authentification) */
    Optional<Utilisateur> findByEmail(String email);

    /** Vérifie l'existence d'un email (pour l'unicité) */
    boolean existsByEmail(String email);
}
