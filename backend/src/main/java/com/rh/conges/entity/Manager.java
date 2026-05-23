package com.rh.conges.entity;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.util.ArrayList;
import java.util.List;

/**
 * Entité représentant un Manager dans la hiérarchie de l'entreprise.
 * Un manager peut approuver ou refuser les demandes de congé
 * de ses employés et déléguer ses droits temporairement.
 */
@Entity
@Table(name = "managers")
@Data
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@EqualsAndHashCode(callSuper = true)
@ToString(callSuper = true)
@PrimaryKeyJoinColumn(name = "utilisateur_id")
public class Manager extends Utilisateur {

    /** Niveau hiérarchique du manager (1 = direction, 2 = intermédiaire, etc.) */
    @Column(name = "niveau_hierarchique")
    @Builder.Default
    private Integer niveauHierarchique = 1;

    /** Département géré par ce manager */
    @Column(name = "departement", length = 100)
    private String departement;

    /**
     * Liste des employés sous la responsabilité de ce manager.
     * Un manager peut gérer plusieurs employés.
     */
    @OneToMany(mappedBy = "manager", fetch = FetchType.LAZY)
    @Builder.Default
    private List<Employe> equipe = new ArrayList<>();

    /**
     * Manager délégué (remplaçant temporaire).
     * Permet la délégation des droits d'approbation.
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "delegue_id")
    private Manager delegue;
}
