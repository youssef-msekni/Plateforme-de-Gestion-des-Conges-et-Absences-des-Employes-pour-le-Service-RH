package com.rh.conges.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Entité représentant une notification envoyée à un utilisateur.
 * Les notifications sont générées automatiquement lors des changements
 * de statut des demandes de congé.
 */
@Entity
@Table(name = "notifications")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    /** Destinataire de la notification */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "utilisateur_id", nullable = false)
    private Utilisateur destinataire;

    /** Type de notification */
    @Enumerated(EnumType.STRING)
    @Column(name = "type", nullable = false)
    private TypeNotification type;

    /** Message de la notification */
    @Column(name = "message", nullable = false, length = 500)
    private String message;

    /** Indique si la notification a été lue */
    @Column(name = "lu", nullable = false)
    @Builder.Default
    private Boolean lu = false;

    /** Référence à la demande de congé concernée (UUID en string) */
    @Column(name = "demande_id")
    private UUID demandeId;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    /**
     * Types de notifications gérés par le système.
     */
    public enum TypeNotification {
        DEMANDE_SOUMISE,          // Notification au manager : nouvelle demande
        DEMANDE_APPROUVEE_MANAGER, // Notification au RH : demande validée par manager
        DEMANDE_APPROUVEE_RH,     // Notification à l'employé : demande approuvée
        DEMANDE_REFUSEE,          // Notification à l'employé : demande refusée
        DEMANDE_ANNULEE,          // Notification au manager/RH : demande annulée
        SOLDE_MODIFIE,            // Notification à l'employé : solde ajusté par RH
        RAPPEL_CONGE              // Rappel avant début du congé
    }
}
