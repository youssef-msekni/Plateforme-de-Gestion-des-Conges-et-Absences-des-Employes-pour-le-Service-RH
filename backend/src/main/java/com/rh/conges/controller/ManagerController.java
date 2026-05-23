package com.rh.conges.controller;

import com.rh.conges.dto.DemandeCongeDTO;
import com.rh.conges.dto.UtilisateurDTO;
import com.rh.conges.repository.UtilisateurRepository;
import com.rh.conges.service.impl.DemandeCongeService;
import com.rh.conges.service.impl.UtilisateurService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * Contrôleur REST pour les opérations Manager.
 * Protégé : MANAGER, ADMIN_RH.
 *
 * GET  /api/manager/demandes-en-attente          → Demandes à traiter
 * PUT  /api/manager/demandes/{id}/approuver      → Approuver une demande
 * PUT  /api/manager/demandes/{id}/refuser        → Refuser une demande
 * GET  /api/manager/mon-equipe                   → Liste des employés de son équipe
 */
@RestController
@RequestMapping("/api/manager")
@RequiredArgsConstructor
public class ManagerController {

    private final DemandeCongeService demandeService;
    private final UtilisateurService utilisateurService;
    private final UtilisateurRepository utilisateurRepository;

    /** Récupère les demandes en attente d'approbation du manager connecté */
    @GetMapping("/demandes-en-attente")
    public ResponseEntity<List<DemandeCongeDTO.Response>> getDemandesEnAttente(
            @AuthenticationPrincipal UserDetails userDetails) {
        UUID managerId = getIdFromEmail(userDetails.getUsername());
        return ResponseEntity.ok(demandeService.getDemandesEnAttenteManager(managerId));
    }

    /** Approuve une demande de congé (1er niveau) */
    @PutMapping("/demandes/{id}/approuver")
    public ResponseEntity<DemandeCongeDTO.Response> approuver(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails userDetails) {
        UUID managerId = getIdFromEmail(userDetails.getUsername());
        return ResponseEntity.ok(demandeService.approuverParManager(id, managerId));
    }

    /** Refuse une demande de congé avec motif */
    @PutMapping("/demandes/{id}/refuser")
    public ResponseEntity<DemandeCongeDTO.Response> refuser(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody DemandeCongeDTO.DecisionRequest request) {
        UUID managerId = getIdFromEmail(userDetails.getUsername());
        return ResponseEntity.ok(
                demandeService.refuserParManager(id, managerId, request.getMotifRefus()));
    }

    /** Récupère la liste des employés de l'équipe du manager */
    @GetMapping("/mon-equipe")
    public ResponseEntity<List<UtilisateurDTO.Response>> getMonEquipe(
            @AuthenticationPrincipal UserDetails userDetails) {
        UUID managerId = getIdFromEmail(userDetails.getUsername());
        return ResponseEntity.ok(utilisateurService.getTousLesEmployes().stream()
                .filter(e -> managerId.equals(e.getManagerId()))
                .toList());
    }

    /** Toutes les demandes (vu par le manager, toutes ses équipes) */
    @GetMapping("/toutes-demandes")
    public ResponseEntity<List<DemandeCongeDTO.Response>> getToutesDemandes(
            @AuthenticationPrincipal UserDetails userDetails) {
        UUID managerId = getIdFromEmail(userDetails.getUsername());
        // Retourne toutes les demandes des employés de ce manager
        List<UtilisateurDTO.Response> equipe = utilisateurService.getTousLesEmployes().stream()
                .filter(e -> managerId.equals(e.getManagerId()))
                .toList();
        return ResponseEntity.ok(
                demandeService.getToutesDemandes().stream()
                        .filter(d -> equipe.stream().anyMatch(e -> e.getId().equals(d.getEmployeId())))
                        .toList()
        );
    }

    private UUID getIdFromEmail(String email) {
        return utilisateurRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"))
                .getId();
    }
}
