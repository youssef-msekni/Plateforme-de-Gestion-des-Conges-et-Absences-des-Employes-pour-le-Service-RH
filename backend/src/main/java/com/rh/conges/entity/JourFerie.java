package com.rh.conges.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.util.UUID;

/**
 * Entité représentant un jour férié national ou régional.
 * Les jours fériés sont exclus du calcul des durées de congé.
 * L'AdminRH peut gérer la liste des jours fériés par année et région.
 */
@Entity
@Table(name = "jours_feries",
       uniqueConstraints = @UniqueConstraint(columnNames = {"date", "region", "annee"}))
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class JourFerie {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    /** Date du jour férié */
    @Column(name = "date", nullable = false)
    private LocalDate date;

    /** Libellé du jour férié (ex: "Fête du Travail") */
    @Column(name = "libelle", nullable = false, length = 150)
    private String libelle;

    /**
     * Région ou "NATIONAL" si applicable à tout le pays.
     * Permet de gérer les jours fériés régionaux (ex: Alsace-Moselle).
     */
    @Column(name = "region", length = 100)
    @Builder.Default
    private String region = "NATIONAL";

    /** Année de référence */
    @Column(name = "annee", nullable = false)
    private Integer annee;

    /** Indique si c'est un jour chômé (non travaillé) */
    @Column(name = "chome")
    @Builder.Default
    private Boolean chome = true;
}
