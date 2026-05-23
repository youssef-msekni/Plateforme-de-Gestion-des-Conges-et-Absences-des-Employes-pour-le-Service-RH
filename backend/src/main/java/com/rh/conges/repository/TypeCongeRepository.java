package com.rh.conges.repository;

import com.rh.conges.entity.TypeConge;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

/**
 * Repository JPA pour l'entité TypeConge.
 */
@Repository
public interface TypeCongeRepository extends JpaRepository<TypeConge, UUID> {

    /** Récupère uniquement les types de congé actifs */
    List<TypeConge> findByActifTrue();

    boolean existsByLibelle(String libelle);
}
