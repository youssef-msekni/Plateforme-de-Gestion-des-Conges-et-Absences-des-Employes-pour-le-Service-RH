package com.rh.conges.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.UUID;

/**
 * Entité représentant le solde de congé d'un employé pour un type donné.
 * Chaque employé possède un solde par TypeConge et par année.
 */
@Entity
@Table(name = "soldes_conge",
       uniqueConstraints = @UniqueConstraint(columnNames = {"employe_id", "type_conge_id", "annee"}))
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SoldeConge {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    /** Employé propriétaire du solde */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "employe_id", nullable = false)
    private Employe employe;

    /** Type de congé associé à ce solde */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "type_conge_id", nullable = false)
    private TypeConge typeConge;

    /** Nombre de jours initiaux alloués en début d'année */
    @Column(name = "solde_initial", nullable = false)
    @Builder.Default
    private Float soldeInitial = 0f;

    /** Nombre de jours consommés (demandes approuvées) */
    @Column(name = "solde_consomme", nullable = false)
    @Builder.Default
    private Float soldeConsomme = 0f;

    /** Nombre de jours restants = initial - consommé */
    @Column(name = "solde_restant", nullable = false)
    @Builder.Default
    private Float soldeRestant = 0f;

    /** Année de référence du solde */
    @Column(name = "annee", nullable = false)
    private Integer annee;

    /**
     * Crédite le solde d'un nombre de jours (ajout de droits).
     * @param jours nombre de jours à ajouter
     */
    public void crediter(Float jours) {
        this.soldeInitial += jours;
        this.soldeRestant += jours;
    }

    /**
     * Débite le solde d'un nombre de jours (consommation de congé).
     * @param jours nombre de jours à consommer
     * @throws IllegalStateException si le solde est insuffisant
     */
    public void debiter(Float jours) {
        if (this.soldeRestant < jours) {
            throw new IllegalStateException("Solde insuffisant : " + this.soldeRestant + " jour(s) disponible(s)");
        }
        this.soldeConsomme += jours;
        this.soldeRestant -= jours;
    }

    /**
     * Rembourse des jours (annulation d'une demande approuvée).
     * @param jours nombre de jours à rembourser
     */
    public void rembourser(Float jours) {
        this.soldeConsomme -= jours;
        this.soldeRestant += jours;
    }
}
