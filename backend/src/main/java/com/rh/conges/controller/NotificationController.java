package com.rh.conges.controller;

import com.rh.conges.dto.NotificationDTO;
import com.rh.conges.entity.Notification;
import com.rh.conges.repository.NotificationRepository;
import com.rh.conges.repository.UtilisateurRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Contrôleur REST pour la gestion des notifications.
 * Accessible à tous les utilisateurs authentifiés.
 *
 * GET  /api/notifications            → Mes notifications
 * GET  /api/notifications/count      → Nombre de non-lues
 * PUT  /api/notifications/{id}/lire  → Marquer comme lue
 * PUT  /api/notifications/lire-tout  → Tout marquer comme lu
 */
@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationRepository notificationRepo;
    private final UtilisateurRepository utilisateurRepo;

    @GetMapping
    public ResponseEntity<List<NotificationDTO>> getMesNotifications(
            @AuthenticationPrincipal UserDetails userDetails) {
        UUID userId = getIdFromEmail(userDetails.getUsername());
        List<Notification> notifs = notificationRepo
                .findByDestinataireIdOrderByCreatedAtDesc(userId);
        return ResponseEntity.ok(notifs.stream().map(this::toDTO).collect(Collectors.toList()));
    }

    @GetMapping("/count")
    public ResponseEntity<Map<String, Long>> getCount(
            @AuthenticationPrincipal UserDetails userDetails) {
        UUID userId = getIdFromEmail(userDetails.getUsername());
        long count = notificationRepo.countByDestinataireIdAndLuFalse(userId);
        return ResponseEntity.ok(Map.of("nonLues", count));
    }

    @PutMapping("/{id}/lire")
    public ResponseEntity<Void> marquerLue(@PathVariable UUID id) {
        notificationRepo.findById(id).ifPresent(n -> {
            n.setLu(true);
            notificationRepo.save(n);
        });
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/lire-tout")
    public ResponseEntity<Void> marquerToutLu(
            @AuthenticationPrincipal UserDetails userDetails) {
        UUID userId = getIdFromEmail(userDetails.getUsername());
        notificationRepo.findByDestinataireIdAndLuFalse(userId).forEach(n -> {
            n.setLu(true);
            notificationRepo.save(n);
        });
        return ResponseEntity.noContent().build();
    }

    private UUID getIdFromEmail(String email) {
        return utilisateurRepo.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé")).getId();
    }

    private NotificationDTO toDTO(Notification n) {
        return NotificationDTO.builder()
                .id(n.getId()).type(n.getType().name())
                .message(n.getMessage()).lu(n.getLu())
                .demandeId(n.getDemandeId()).createdAt(n.getCreatedAt())
                .build();
    }
}
