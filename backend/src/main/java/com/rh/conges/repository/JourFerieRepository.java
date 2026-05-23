package com.rh.conges.repository;

import com.rh.conges.entity.JourFerie;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/**
 * Repository JPA pour l'entité JourFerie.
 */
@Repository
public interface JourFerieRepository extends JpaRepository<JourFerie, UUID> {

    /** Récupère les jours fériés d'une année */
    List<JourFerie> findByAnnee(Integer annee);

    /** Récupère les jours fériés d'une période pour calcul de durée */
    List<JourFerie> findByDateBetween(LocalDate debut, LocalDate fin);

    boolean existsByDateAndRegion(LocalDate date, String region);
}
