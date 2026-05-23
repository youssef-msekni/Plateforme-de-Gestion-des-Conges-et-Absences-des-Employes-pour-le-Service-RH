package com.rh.conges.entity;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/**
 * Entité représentant un employé de l'entreprise.
 * Un employé peut soumettre des demandes de congé,
 * consulter son solde et annuler ses demandes en attente.
 */
@Entity
@Table(name = "employes")
@Data
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@EqualsAndHashCode(callSuper = true)
@ToString(callSuper = true)
@PrimaryKeyJoinColumn(name = "utilisateur_id")
public class Employe extends Utilisateur {

    /** Matricule unique de l'employé */
    @Column(name = "matricule", unique = true, length = 20)
    private String matricule;

    /** Poste / intitulé du poste de l'employé */
    @Column(name = "poste", length = 100)
    private String poste;

    /** Département auquel appartient l'employé */
    @Column(name = "departement", length = 100)
    private String departement;

    /** Date d'entrée dans l'entreprise */
    @Column(name = "date_entree")
    private LocalDate dateEntree;

    /** Manager responsable de cet employé (peut être null) */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "manager_id")
    private Manager manager;

    /**
     * Liste des demandes de congé soumises par cet employé.
     * Relation One-to-Many : un employé peut avoir plusieurs demandes.
     */
    @OneToMany(mappedBy = "employe", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @Builder.Default
    private List<DemandeConge> demandesConge = new ArrayList<>();

    /**
     * Liste des soldes de congé par type (congé annuel, maladie, etc.).
     * Relation One-to-Many : un employé a un solde par type de congé.
     */
    @OneToMany(mappedBy = "employe", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @Builder.Default
    private List<SoldeConge> soldesConge = new ArrayList<>();
}
