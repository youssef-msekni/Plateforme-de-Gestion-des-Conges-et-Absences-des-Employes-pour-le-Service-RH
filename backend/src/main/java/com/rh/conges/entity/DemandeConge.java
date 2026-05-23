package com.rh.conges.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Entité représentant une demande de congé soumise par un employé.
 * Cycle de vie : BROUILLON → EN_ATTENTE_MANAGER → EN_ATTENTE_RH → APPROUVE / REFUSE
 */
@Entity
@Table(name = "demandes_conge")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DemandeConge {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    /** Employé à l'origine de la demande */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "employe_id", nullable = false)
    private Employe employe;

    /** Type de congé demandé */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "type_conge_id", nullable = false)
    private TypeConge typeConge;

    /** Manager qui a traité la demande (1er niveau) */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "manager_id")
    private Manager manager;

    /** Date de début du congé */
    @Column(name = "date_debut", nullable = false)
    private LocalDate dateDebut;

    /** Date de fin du congé */
    @Column(name = "date_fin", nullable = false)
    private LocalDate dateFin;

    /** Nombre de jours ouvrables calculé */
    @Column(name = "duree_jours", nullable = false)
    private Integer dureeJours;

    /** Statut courant de la demande */
    @Enumerated(EnumType.STRING)
    @Column(name = "statut", nullable = false)
    @Builder.Default
    private Statut statut = Statut.EN_ATTENTE_MANAGER;

    /** Motif de refus (renseigné si REFUSE) */
    @Column(name = "motif_refus", length = 500)
    private String motifRefus;

    /** Commentaire libre de l'employé */
    @Column(name = "commentaire", length = 500)
    private String commentaire;

    /** Indique si un PDF a été généré pour cette demande */
    @Column(name = "pdf_genere")
    @Builder.Default
    private Boolean pdfGenere = false;

    /** Chemin vers le fichier PDF généré */
    @Column(name = "pdf_path", length = 255)
    private String pdfPath;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    /** Date d'approbation ou de refus */
    @Column(name = "date_traitement")
    private LocalDateTime dateTraitement;

    /**
     * Enumération des statuts possibles pour une demande de congé.
     * Suit le workflow d'approbation à deux niveaux (Manager puis RH).
     */
    public enum Statut {
        EN_ATTENTE_MANAGER,  // Soumise, en attente du manager
        EN_ATTENTE_RH,       // Approuvée par manager, en attente RH
        APPROUVE,            // Validée par RH
        REFUSE,              // Refusée (par manager ou RH)
        ANNULE               // Annulée par l'employé
    }
}
