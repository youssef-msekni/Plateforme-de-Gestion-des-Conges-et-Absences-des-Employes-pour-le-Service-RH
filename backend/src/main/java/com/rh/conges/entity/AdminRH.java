package com.rh.conges.entity;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.util.ArrayList;
import java.util.List;

/**
 * Entité représentant un Administrateur RH.
 * L'AdminRH a les pleins droits sur la plateforme :
 * création d'utilisateurs, configuration des types de congé,
 * génération de rapports, ajustement des soldes et gestion des jours fériés.
 */
@Entity
@Table(name = "admins_rh")
@Data
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@EqualsAndHashCode(callSuper = true)
@ToString(callSuper = true)
@PrimaryKeyJoinColumn(name = "utilisateur_id")
public class AdminRH extends Utilisateur {

    /** Code interne de l'administrateur RH */
    @Column(name = "code_admin", unique = true, length = 20)
    private String codeAdmin;

    /**
     * Liste des départements gérés par cet administrateur RH.
     * Stocké comme JSON ou liste séparée par des virgules.
     */
    @ElementCollection
    @CollectionTable(name = "admin_departements", joinColumns = @JoinColumn(name = "admin_id"))
    @Column(name = "departement")
    @Builder.Default
    private List<String> departementsGeres = new ArrayList<>();
}
