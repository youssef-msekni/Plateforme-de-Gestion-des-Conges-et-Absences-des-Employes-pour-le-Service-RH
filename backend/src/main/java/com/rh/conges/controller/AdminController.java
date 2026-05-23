package com.rh.conges.controller;

import com.rh.conges.dto.DemandeCongeDTO;
import com.rh.conges.dto.SoldeCongeDTO;
import com.rh.conges.dto.UtilisateurDTO;
import com.rh.conges.entity.JourFerie;
import com.rh.conges.entity.TypeConge;
import com.rh.conges.repository.JourFerieRepository;
import com.rh.conges.repository.TypeCongeRepository;
import com.rh.conges.service.impl.DemandeCongeService;
import com.rh.conges.service.impl.UtilisateurService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Contrôleur REST pour les opérations Admin RH.
 * Accès restreint : ADMIN_RH uniquement.
 *
 * Gestion utilisateurs, types de congé, jours fériés,
 * validation finale des demandes, soldes, statistiques.
 */
@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN_RH')")
public class AdminController {

    private final DemandeCongeService demandeService;
    private final UtilisateurService utilisateurService;
    private final TypeCongeRepository typeCongeRepo;
    private final JourFerieRepository jourFerieRepo;

    // ==================== UTILISATEURS ====================

    /** Liste tous les employés */
    @GetMapping("/employes")
    public ResponseEntity<List<UtilisateurDTO.Response>> getEmployes() {
        return ResponseEntity.ok(utilisateurService.getTousLesEmployes());
    }

    /** Liste tous les managers */
    @GetMapping("/managers")
    public ResponseEntity<List<UtilisateurDTO.Response>> getManagers() {
        return ResponseEntity.ok(utilisateurService.getTousLesManagers());
    }

    /** Crée un nouvel employé */
    @PostMapping("/employes")
    public ResponseEntity<UtilisateurDTO.Response> creerEmploye(
            @Valid @RequestBody UtilisateurDTO.CreateEmployeRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(utilisateurService.creerEmploye(request));
    }

    /** Crée un nouveau manager */
    @PostMapping("/managers")
    public ResponseEntity<UtilisateurDTO.Response> creerManager(
            @Valid @RequestBody UtilisateurDTO.CreateManagerRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(utilisateurService.creerManager(request));
    }

    /** Désactive un compte utilisateur */
    @PutMapping("/utilisateurs/{id}/desactiver")
    public ResponseEntity<Void> desactiver(@PathVariable UUID id) {
        utilisateurService.desactiverCompte(id);
        return ResponseEntity.noContent().build();
    }

    /** Réactive un compte utilisateur */
    @PutMapping("/utilisateurs/{id}/activer")
    public ResponseEntity<Void> activer(@PathVariable UUID id) {
        utilisateurService.activerCompte(id);
        return ResponseEntity.noContent().build();
    }

    /**
     * Création universelle d'un utilisateur (EMPLOYE, MANAGER ou ADMIN_RH).
     * Le champ 'role' du body détermine le type de compte à créer.
     */
    @PostMapping("/utilisateurs")
    public ResponseEntity<UtilisateurDTO.Response> creerUtilisateur(
            @Valid @RequestBody UtilisateurDTO.CreateUtilisateurRequest request) {
        UtilisateurDTO.Response created = switch (request.getRole()) {
            case EMPLOYE -> {
                UtilisateurDTO.CreateEmployeRequest req = UtilisateurDTO.CreateEmployeRequest.builder()
                        .nom(request.getNom()).prenom(request.getPrenom())
                        .email(request.getEmail()).password(request.getPassword())
                        .matricule(request.getMatricule()).poste(request.getPoste())
                        .departement(request.getDepartement()).dateEntree(request.getDateEntree())
                        .managerId(request.getManagerId())
                        .build();
                yield utilisateurService.creerEmploye(req);
            }
            case MANAGER -> {
                UtilisateurDTO.CreateManagerRequest req = UtilisateurDTO.CreateManagerRequest.builder()
                        .nom(request.getNom()).prenom(request.getPrenom())
                        .email(request.getEmail()).password(request.getPassword())
                        .departement(request.getDepartement())
                        .niveauHierarchique(request.getNiveauHierarchique() != null ? request.getNiveauHierarchique() : 1)
                        .build();
                yield utilisateurService.creerManager(req);
            }
            case ADMIN_RH -> utilisateurService.creerAdminRH(request);
        };
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    // ==================== DEMANDES ====================

    /** Toutes les demandes du système */
    @GetMapping("/demandes")
    public ResponseEntity<List<DemandeCongeDTO.Response>> getToutesDemandes() {
        return ResponseEntity.ok(demandeService.getToutesDemandes());
    }

    /** Demandes en attente de validation RH */
    @GetMapping("/demandes/en-attente-rh")
    public ResponseEntity<List<DemandeCongeDTO.Response>> getDemandesEnAttenteRH() {
        return ResponseEntity.ok(demandeService.getDemandesEnAttenteRH());
    }

    /** Approuve une demande en attente RH */
    @PutMapping("/demandes/{id}/approuver")
    public ResponseEntity<DemandeCongeDTO.Response> approuver(@PathVariable UUID id) {
        return ResponseEntity.ok(demandeService.approuverParRH(id));
    }

    /** Refuse une demande avec motif */
    @PutMapping("/demandes/{id}/refuser")
    public ResponseEntity<DemandeCongeDTO.Response> refuser(
            @PathVariable UUID id,
            @Valid @RequestBody DemandeCongeDTO.DecisionRequest request) {
        return ResponseEntity.ok(demandeService.refuserParRH(id, request.getMotifRefus()));
    }

    /** Détail d'une demande spécifique */
    @GetMapping("/demandes/{id}")
    public ResponseEntity<DemandeCongeDTO.Response> getDemande(@PathVariable UUID id) {
        return ResponseEntity.ok(demandeService.getDemande(id));
    }

    // ==================== SOLDES ====================

    /** Soldes d'un employé spécifique */
    @GetMapping("/employes/{id}/soldes")
    public ResponseEntity<List<SoldeCongeDTO>> getSoldesEmploye(@PathVariable UUID id) {
        return ResponseEntity.ok(utilisateurService.getSoldesEmploye(id));
    }

    /** Ajuste le solde d'un employé */
    @PutMapping("/employes/{id}/soldes/{typeCongeId}")
    public ResponseEntity<SoldeCongeDTO> ajusterSolde(
            @PathVariable UUID id,
            @PathVariable UUID typeCongeId,
            @RequestBody Map<String, Float> body) {
        Float nouveauSolde = body.get("nouveauSolde");
        return ResponseEntity.ok(utilisateurService.ajusterSolde(id, typeCongeId, nouveauSolde));
    }

    // ==================== TYPES DE CONGÉ ====================

    /** Liste tous les types de congé */
    @GetMapping("/types-conge")
    public ResponseEntity<List<TypeConge>> getTypesConge() {
        return ResponseEntity.ok(typeCongeRepo.findAll());
    }

    /** Crée un type de congé */
    @PostMapping("/types-conge")
    public ResponseEntity<TypeConge> creerTypeConge(@RequestBody TypeConge typeConge) {
        return ResponseEntity.status(HttpStatus.CREATED).body(typeCongeRepo.save(typeConge));
    }

    /** Met à jour un type de congé */
    @PutMapping("/types-conge/{id}")
    public ResponseEntity<TypeConge> majTypeConge(@PathVariable UUID id, @RequestBody TypeConge body) {
        TypeConge type = typeCongeRepo.findById(id)
                .orElseThrow(() -> new com.rh.conges.exception.ResourceNotFoundException("Type non trouvé"));
        type.setLibelle(body.getLibelle());
        type.setCouleur(body.getCouleur());
        type.setNombreJours(body.getNombreJours());
        type.setActif(body.getActif());
        type.setJustificatifRequis(body.getJustificatifRequis());
        type.setDelaiPrevenance(body.getDelaiPrevenance());
        return ResponseEntity.ok(typeCongeRepo.save(type));
    }

    // ==================== JOURS FÉRIÉS ====================

    /** Liste les jours fériés d'une année */
    @GetMapping("/jours-feries/{annee}")
    public ResponseEntity<List<JourFerie>> getJoursFeries(@PathVariable Integer annee) {
        return ResponseEntity.ok(jourFerieRepo.findByAnnee(annee));
    }

    /** Ajoute un jour férié */
    @PostMapping("/jours-feries")
    public ResponseEntity<JourFerie> ajouterJourFerie(@RequestBody JourFerie jourFerie) {
        return ResponseEntity.status(HttpStatus.CREATED).body(jourFerieRepo.save(jourFerie));
    }

    /** Supprime un jour férié */
    @DeleteMapping("/jours-feries/{id}")
    public ResponseEntity<Void> supprimerJourFerie(@PathVariable UUID id) {
        jourFerieRepo.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // ==================== STATISTIQUES ====================

    /** Dashboard stats: total demandes, en attente, approuvées, refusées */
    @GetMapping("/statistiques")
    public ResponseEntity<Map<String, Object>> getStatistiques() {
        List<DemandeCongeDTO.Response> toutes = demandeService.getToutesDemandes();
        long enAttente = toutes.stream()
                .filter(d -> d.getStatut().name().startsWith("EN_ATTENTE")).count();
        long approuvees = toutes.stream()
                .filter(d -> d.getStatut().name().equals("APPROUVE")).count();
        long refusees = toutes.stream()
                .filter(d -> d.getStatut().name().equals("REFUSE")).count();
        long employes = utilisateurService.getTousLesEmployes().size();

        return ResponseEntity.ok(Map.of(
                "totalDemandes", toutes.size(),
                "enAttente", enAttente,
                "approuvees", approuvees,
                "refusees", refusees,
                "totalEmployes", employes
        ));
    }
}
