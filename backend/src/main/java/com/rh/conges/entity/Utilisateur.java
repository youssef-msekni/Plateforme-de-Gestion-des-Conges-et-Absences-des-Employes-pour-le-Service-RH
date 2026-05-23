package com.rh.conges.entity;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Entité abstraite représentant un utilisateur du système.
 * Classe de base pour Employe, Manager et AdminRH.
 * Utilise une stratégie d'héritage JOINED.
 */
@Entity
@Inheritance(strategy = InheritanceType.JOINED)
@Table(name = "utilisateurs")
@Data
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
public abstract class Utilisateur {

    /** Identifiant unique UUID */
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    /** Nom de l'utilisateur */
    @Column(name = "nom", nullable = false, length = 100)
    private String nom;

    /** Prénom de l'utilisateur */
    @Column(name = "prenom", nullable = false, length = 100)
    private String prenom;

    /** Email unique servant d'identifiant de connexion */
    @Column(name = "email", nullable = false, unique = true, length = 150)
    private String email;

    /** Mot de passe hashé (BCrypt) */
    @Column(name = "password", nullable = false)
    private String password;

    /** Rôle de l'utilisateur dans le système */
    @Enumerated(EnumType.STRING)
    @Column(name = "role", nullable = false)
    private Role role;

    /**
     * Statut du compte (actif/inactif).
     * @Builder.Default compatible avec @SuperBuilder
     */
    @Enumerated(EnumType.STRING)
    @Column(name = "statut", nullable = false)
    @Builder.Default
    private StatutUtilisateur statut = StatutUtilisateur.ACTIF;

    /** Date de création du compte */
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    /** Date de dernière modification */
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    /** Enumération des rôles possibles */
    public enum Role {
        EMPLOYE, MANAGER, ADMIN_RH
    }

    /** Enumération des statuts du compte */
    public enum StatutUtilisateur {
        ACTIF, INACTIF
    }
}
