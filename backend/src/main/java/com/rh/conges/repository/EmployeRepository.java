package com.rh.conges.repository;

import com.rh.conges.entity.Employe;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Repository JPA pour l'entité Employe.
 */
@Repository
public interface EmployeRepository extends JpaRepository<Employe, UUID> {

    Optional<Employe> findByEmail(String email);

    Optional<Employe> findByMatricule(String matricule);

    boolean existsByMatricule(String matricule);

    /** Récupère tous les employés d'un département */
    List<Employe> findByDepartement(String departement);

    /** Récupère tous les employés rattachés à un manager */
    List<Employe> findByManagerId(UUID managerId);

    /** Récupère les employés sans manager assigné */
    List<Employe> findByManagerIsNull();

    /** Compte les employés par département */
    @Query("SELECT e.departement, COUNT(e) FROM Employe e GROUP BY e.departement")
    List<Object[]> countByDepartement();
}
