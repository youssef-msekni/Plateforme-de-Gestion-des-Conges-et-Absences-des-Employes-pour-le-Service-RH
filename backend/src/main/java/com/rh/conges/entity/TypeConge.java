package com.rh.conges.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.UUID;

/**
 * Entité représentant un type de congé (ex: Congé Annuel, Maladie, RTT...).
 * L'AdminRH peut créer, modifier et désactiver des types de congé.
 */
@Entity
@Table(name = "types_conge")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TypeConge {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    /** Libellé du type de congé (ex: "Congé Annuel") */
    @Column(name = "libelle", nullable = false, unique = true, length = 100)
    private String libelle;

    /** Couleur d'affichage (code hex) pour le calendrier */
    @Column(name = "couleur", length = 7)
    @Builder.Default
    private String couleur = "#3B82F6";

    /** Genre grammatical pour l'affichage ("masculin"/"féminin") */
    @Column(name = "genre", length = 10)
    @Builder.Default
    private String genre = "masculin";

    /** Nombre de jours alloués par défaut par an */
    @Column(name = "nombre_jours")
    @Builder.Default
    private Integer nombreJours = 0;

    /** Règles spécifiques en JSON (ex: justificatif requis, délai de prévenance...) */
    @Column(name = "regles_report", columnDefinition = "TEXT")
    private String reglesReport;

    /** Indique si ce type est actif (disponible pour les demandes) */
    @Column(name = "actif", nullable = false)
    @Builder.Default
    private Boolean actif = true;

    /** Indique si un justificatif est requis */
    @Column(name = "justificatif_requis")
    @Builder.Default
    private Boolean justificatifRequis = false;

    /** Délai de prévenance en jours (0 = aucun) */
    @Column(name = "delai_prevenance")
    @Builder.Default
    private Integer delaiPrevenance = 0;
}
