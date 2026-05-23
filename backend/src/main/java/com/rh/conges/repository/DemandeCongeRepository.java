package com.rh.conges.repository;

import com.rh.conges.entity.DemandeConge;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/**
 * Repository JPA pour l'entité DemandeConge.
 * Fournit des requêtes pour les différents workflows métier.
 */
@Repository
public interface DemandeCongeRepository extends JpaRepository<DemandeConge, UUID> {

    /** Toutes les demandes d'un employé */
    List<DemandeConge> findByEmployeId(UUID employeId);

    /** Demandes d'un employé par statut */
    List<DemandeConge> findByEmployeIdAndStatut(UUID employeId, DemandeConge.Statut statut);

    /** Demandes en attente pour un manager (toute son équipe) */
    @Query("SELECT d FROM DemandeConge d WHERE d.manager.id = :managerId AND d.statut = :statut")
    List<DemandeConge> findByManagerIdAndStatut(@Param("managerId") UUID managerId,
                                                @Param("statut") DemandeConge.Statut statut);

    /** Toutes les demandes en attente de validation RH */
    List<DemandeConge> findByStatut(DemandeConge.Statut statut);

    /** Demandes d'un département sur une période */
    @Query("SELECT d FROM DemandeConge d WHERE d.employe.departement = :dept " +
           "AND d.dateDebut >= :debut AND d.dateFin <= :fin")
    List<DemandeConge> findByDepartementAndPeriode(@Param("dept") String departement,
                                                    @Param("debut") LocalDate debut,
                                                    @Param("fin") LocalDate fin);

    /** Détecte les chevauchements de congé pour un employé */
    @Query("SELECT d FROM DemandeConge d WHERE d.employe.id = :employeId " +
           "AND d.statut NOT IN ('REFUSE', 'ANNULE') " +
           "AND d.dateDebut <= :fin AND d.dateFin >= :debut")
    List<DemandeConge> findChevauchements(@Param("employeId") UUID employeId,
                                          @Param("debut") LocalDate debut,
                                          @Param("fin") LocalDate fin);

    /** Statistiques par type de congé */
    @Query("SELECT d.typeConge.libelle, COUNT(d), SUM(d.dureeJours) FROM DemandeConge d " +
           "WHERE d.statut = 'APPROUVE' GROUP BY d.typeConge.libelle")
    List<Object[]> statistiquesParType();

    /** Demandes approuvées d'un employé sur une année */
    @Query("SELECT d FROM DemandeConge d WHERE d.employe.id = :employeId " +
           "AND d.statut = 'APPROUVE' " +
           "AND YEAR(d.dateDebut) = :annee")
    List<DemandeConge> findApprouveesParAnnee(@Param("employeId") UUID employeId,
                                               @Param("annee") int annee);
}
