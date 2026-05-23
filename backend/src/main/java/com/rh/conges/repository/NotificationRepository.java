package com.rh.conges.repository;

import com.rh.conges.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

/**
 * Repository JPA pour l'entité Notification.
 */
@Repository
public interface NotificationRepository extends JpaRepository<Notification, UUID> {

    /** Notifications d'un utilisateur, non lues en premier */
    List<Notification> findByDestinataireIdOrderByCreatedAtDesc(UUID utilisateurId);

    /** Notifications non lues d'un utilisateur */
    List<Notification> findByDestinataireIdAndLuFalse(UUID utilisateurId);

    /** Compte les notifications non lues d'un utilisateur */
    long countByDestinataireIdAndLuFalse(UUID utilisateurId);
}
