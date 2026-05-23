package com.rh.conges.dto;

import com.rh.conges.entity.DemandeConge;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * DTO pour la création et la consultation d'une demande de congé.
 */
public class DemandeCongeDTO {

    /** DTO de création d'une demande de congé */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Request {

        @NotNull(message = "Le type de congé est obligatoire")
        private UUID typeCongeId;

        @NotNull(message = "La date de début est obligatoire")
        @FutureOrPresent(message = "La date de début ne peut pas être dans le passé")
        private LocalDate dateDebut;

        @NotNull(message = "La date de fin est obligatoire")
        private LocalDate dateFin;

        @Size(max = 500, message = "Le commentaire ne doit pas dépasser 500 caractères")
        private String commentaire;
    }

    /** DTO de réponse avec toutes les informations d'une demande */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Response {

        private UUID id;
        private UUID employeId;
        private String employeNom;
        private String employePrenom;
        private String employeMatricule;
        private String employeDepartement;
        private UUID typeCongeId;
        private String typeCongeLibelle;
        private String typeCongeColor;
        private LocalDate dateDebut;
        private LocalDate dateFin;
        private Integer dureeJours;
        private DemandeConge.Statut statut;
        private String motifRefus;
        private String commentaire;
        private String managerNom;
        private Boolean pdfGenere;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        private LocalDateTime dateTraitement;
    }

    /** DTO pour l'action d'approbation/refus */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DecisionRequest {

        @Size(max = 500, message = "Le motif ne doit pas dépasser 500 caractères")
        private String motifRefus;
    }
}
