package com.rh.conges.repository;

import com.rh.conges.entity.SoldeConge;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Repository JPA pour l'entité SoldeConge.
 */
@Repository
public interface SoldeCongeRepository extends JpaRepository<SoldeConge, UUID> {

    List<SoldeConge> findByEmployeId(UUID employeId);

    List<SoldeConge> findByEmployeIdAndAnnee(UUID employeId, Integer annee);

    Optional<SoldeConge> findByEmployeIdAndTypeCongeIdAndAnnee(
            UUID employeId, UUID typeCongeId, Integer annee);

    boolean existsByEmployeIdAndTypeCongeIdAndAnnee(
            UUID employeId, UUID typeCongeId, Integer annee);
}
