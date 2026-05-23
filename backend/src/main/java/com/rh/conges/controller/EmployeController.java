package com.rh.conges.controller;

import com.rh.conges.dto.DemandeCongeDTO;
import com.rh.conges.dto.SoldeCongeDTO;
import com.rh.conges.dto.UtilisateurDTO;
import com.rh.conges.entity.Utilisateur;
import com.rh.conges.repository.UtilisateurRepository;
import com.rh.conges.service.impl.DemandeCongeService;
import com.rh.conges.service.impl.UtilisateurService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * Contrôleur REST pour les opérations Employé.
 * Toutes les routes sont protégées (EMPLOYE, MANAGER, ADMIN_RH).
 *
 * GET    /api/employe/mes-demandes      → Mes demandes de congé
 * POST   /api/employe/demandes          → Soumettre une demande
 * PUT    /api/employe/demandes/{id}/annuler → Annuler une demande
 * GET    /api/employe/mes-soldes        → Mes soldes de congé
 * GET    /api/employe/profil            → Mon profil
 */
@RestController
@RequestMapping("/api/employe")
@RequiredArgsConstructor
public class EmployeController {

    private final DemandeCongeService demandeService;
    private final UtilisateurService utilisateurService;
    private final UtilisateurRepository utilisateurRepository;

    /** Retourne toutes les demandes de congé de l'employé connecté */
    @GetMapping("/mes-demandes")
    public ResponseEntity<List<DemandeCongeDTO.Response>> getMesDemandes(
            @AuthenticationPrincipal UserDetails userDetails) {
        UUID employeId = getIdFromEmail(userDetails.getUsername());
        return ResponseEntity.ok(demandeService.getDemandesEmploye(employeId));
    }

    /** Soumet une nouvelle demande de congé */
    @PostMapping("/demandes")
    public ResponseEntity<DemandeCongeDTO.Response> soumettreDemande(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody DemandeCongeDTO.Request request) {
        UUID employeId = getIdFromEmail(userDetails.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(demandeService.soumettreDemande(employeId, request));
    }

    /** Annule une demande de congé */
    @PutMapping("/demandes/{id}/annuler")
    public ResponseEntity<DemandeCongeDTO.Response> annulerDemande(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails userDetails) {
        UUID employeId = getIdFromEmail(userDetails.getUsername());
        return ResponseEntity.ok(demandeService.annulerDemande(id, employeId));
    }

    /** Retourne les soldes de congé de l'employé connecté */
    @GetMapping("/mes-soldes")
    public ResponseEntity<List<SoldeCongeDTO>> getMesSoldes(
            @AuthenticationPrincipal UserDetails userDetails) {
        UUID employeId = getIdFromEmail(userDetails.getUsername());
        return ResponseEntity.ok(utilisateurService.getSoldesEmploye(employeId));
    }

    /** Retourne le profil de l'utilisateur connecté */
    @GetMapping("/profil")
    public ResponseEntity<UtilisateurDTO.Response> getProfil(
            @AuthenticationPrincipal UserDetails userDetails) {
        UUID userId = getIdFromEmail(userDetails.getUsername());
        return ResponseEntity.ok(utilisateurService.getUtilisateur(userId));
    }

    private UUID getIdFromEmail(String email) {
        return utilisateurRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"))
                .getId();
    }
}
