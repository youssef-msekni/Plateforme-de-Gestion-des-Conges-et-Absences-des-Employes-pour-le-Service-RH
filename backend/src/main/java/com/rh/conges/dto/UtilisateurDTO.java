package com.rh.conges.dto;

import com.rh.conges.entity.Utilisateur;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * DTOs pour la gestion des utilisateurs (Employe, Manager, AdminRH).
 */
public class UtilisateurDTO {

    /** DTO de création d'un employé */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreateEmployeRequest {

        @NotBlank(message = "Le nom est obligatoire")
        private String nom;

        @NotBlank(message = "Le prénom est obligatoire")
        private String prenom;

        @NotBlank(message = "L'email est obligatoire")
        @Email(message = "Format email invalide")
        private String email;

        @NotBlank(message = "Le mot de passe est obligatoire")
        @Size(min = 6, message = "Minimum 6 caractères")
        private String password;

        private String matricule;
        private String poste;
        private String departement;
        private LocalDate dateEntree;
        private UUID managerId;
    }

    /** DTO de création d'un Manager */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreateManagerRequest {

        @NotBlank(message = "Le nom est obligatoire")
        private String nom;

        @NotBlank(message = "Le prénom est obligatoire")
        private String prenom;

        @NotBlank(message = "L'email est obligatoire")
        @Email(message = "Format email invalide")
        private String email;

        @NotBlank(message = "Le mot de passe est obligatoire")
        @Size(min = 6, message = "Minimum 6 caractères")
        private String password;

        private String departement;
        private Integer niveauHierarchique;
    }

    /** DTO de réponse générique pour un utilisateur */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Response {

        private UUID id;
        private String nom;
        private String prenom;
        private String email;
        private String role;
        private String statut;
        private String matricule;
        private String poste;
        private String departement;
        private LocalDate dateEntree;
        private UUID managerId;
        private String managerNom;
        private Integer niveauHierarchique;
        private String codeAdmin;
        private List<String> departementsGeres;
        private LocalDateTime createdAt;
    }

    /** DTO de mise à jour du profil */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UpdateProfileRequest {

        private String nom;
        private String prenom;
        private String poste;
        private String departement;

        @Size(min = 6, message = "Minimum 6 caractères")
        private String newPassword;
        private String currentPassword;
    }

    /**
     * DTO universel de création d'un compte utilisateur.
     * Permet de créer un EMPLOYE, MANAGER ou ADMIN_RH en un seul formulaire.
     * Les champs spécifiques au rôle sont optionnels selon le rôle choisi.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreateUtilisateurRequest {

        /** Rôle du compte à créer */
        @NotNull(message = "Le rôle est obligatoire")
        private com.rh.conges.entity.Utilisateur.Role role;

        /** Informations communes à tous les utilisateurs */
        @NotBlank(message = "Le nom est obligatoire")
        private String nom;

        @NotBlank(message = "Le prénom est obligatoire")
        private String prenom;

        @NotBlank(message = "L'email est obligatoire")
        @Email(message = "Format email invalide")
        private String email;

        @NotBlank(message = "Le mot de passe est obligatoire")
        @Size(min = 6, message = "Minimum 6 caractères")
        private String password;

        // --- Champs Employé ---
        private String matricule;
        private String poste;
        private String departement;
        private LocalDate dateEntree;
        private UUID managerId;

        // --- Champs Manager ---
        private Integer niveauHierarchique;

        // --- Champs Admin RH ---
        private String codeAdmin;
    }
}
