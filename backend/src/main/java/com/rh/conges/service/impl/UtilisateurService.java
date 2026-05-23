package com.rh.conges.service.impl;

import com.rh.conges.dto.SoldeCongeDTO;
import com.rh.conges.dto.UtilisateurDTO;
import com.rh.conges.entity.*;
import com.rh.conges.exception.BusinessException;
import com.rh.conges.exception.ResourceNotFoundException;
import com.rh.conges.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Service de gestion des utilisateurs et des soldes de congé.
 * Utilisé principalement par l'AdminRH pour les opérations CRUD.
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class UtilisateurService {

    private final UtilisateurRepository utilisateurRepo;
    private final EmployeRepository employeRepo;
    private final ManagerRepository managerRepo;
    private final SoldeCongeRepository soldeCongeRepo;
    private final TypeCongeRepository typeCongeRepo;
    private final PasswordEncoder passwordEncoder;
    private final NotificationService notificationService;

    // ===================== CRÉATION =====================

    /** Crée un nouvel employé (par AdminRH) */
    public UtilisateurDTO.Response creerEmploye(UtilisateurDTO.CreateEmployeRequest req) {
        if (utilisateurRepo.existsByEmail(req.getEmail())) {
            throw new BusinessException("Un utilisateur avec cet email existe déjà");
        }

        Employe employe = new Employe();
        employe.setNom(req.getNom());
        employe.setPrenom(req.getPrenom());
        employe.setEmail(req.getEmail());
        employe.setPassword(passwordEncoder.encode(req.getPassword()));
        employe.setRole(Utilisateur.Role.EMPLOYE);
        employe.setStatut(Utilisateur.StatutUtilisateur.ACTIF);
        employe.setMatricule(req.getMatricule());
        employe.setPoste(req.getPoste());
        employe.setDepartement(req.getDepartement());
        employe.setDateEntree(req.getDateEntree() != null ? req.getDateEntree() : LocalDate.now());

        if (req.getManagerId() != null) {
            Manager manager = managerRepo.findById(req.getManagerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Manager non trouvé"));
            employe.setManager(manager);
        }

        Employe saved = (Employe) utilisateurRepo.save(employe);

        // Initialiser les soldes de congé pour l'année courante
        int annee = LocalDate.now().getYear();
        typeCongeRepo.findByActifTrue().forEach(type -> {
            if (!soldeCongeRepo.existsByEmployeIdAndTypeCongeIdAndAnnee(saved.getId(), type.getId(), annee)) {
                SoldeConge solde = SoldeConge.builder()
                        .employe(saved).typeConge(type)
                        .soldeInitial(type.getNombreJours().floatValue())
                        .soldeConsomme(0f)
                        .soldeRestant(type.getNombreJours().floatValue())
                        .annee(annee).build();
                soldeCongeRepo.save(solde);
            }
        });

        log.info("Employé créé : {} {}", saved.getPrenom(), saved.getNom());
        return toResponse(saved);
    }

    /** Crée un nouveau Manager (par AdminRH) */
    public UtilisateurDTO.Response creerManager(UtilisateurDTO.CreateManagerRequest req) {
        if (utilisateurRepo.existsByEmail(req.getEmail())) {
            throw new BusinessException("Un utilisateur avec cet email existe déjà");
        }

        Manager manager = new Manager();
        manager.setNom(req.getNom());
        manager.setPrenom(req.getPrenom());
        manager.setEmail(req.getEmail());
        manager.setPassword(passwordEncoder.encode(req.getPassword()));
        manager.setRole(Utilisateur.Role.MANAGER);
        manager.setStatut(Utilisateur.StatutUtilisateur.ACTIF);
        manager.setDepartement(req.getDepartement());
        manager.setNiveauHierarchique(req.getNiveauHierarchique() != null ? req.getNiveauHierarchique() : 1);

        Manager saved = (Manager) utilisateurRepo.save(manager);
        log.info("Manager créé : {} {}", saved.getPrenom(), saved.getNom());
        return toResponse(saved);
    }

    /** Crée un nouvel Admin RH (par AdminRH) */
    public UtilisateurDTO.Response creerAdminRH(UtilisateurDTO.CreateUtilisateurRequest req) {
        if (utilisateurRepo.existsByEmail(req.getEmail())) {
            throw new BusinessException("Un utilisateur avec cet email existe déjà");
        }

        AdminRH admin = new AdminRH();
        admin.setNom(req.getNom());
        admin.setPrenom(req.getPrenom());
        admin.setEmail(req.getEmail());
        admin.setPassword(passwordEncoder.encode(req.getPassword()));
        admin.setRole(Utilisateur.Role.ADMIN_RH);
        admin.setStatut(Utilisateur.StatutUtilisateur.ACTIF);
        admin.setCodeAdmin(req.getCodeAdmin());

        AdminRH saved = (AdminRH) utilisateurRepo.save(admin);
        log.info("Admin RH créé : {} {}", saved.getPrenom(), saved.getNom());
        return toResponse(saved);
    }

    // ===================== LECTURE =====================

    @Transactional(readOnly = true)
    public List<UtilisateurDTO.Response> getTousLesEmployes() {
        return employeRepo.findAll().stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<UtilisateurDTO.Response> getTousLesManagers() {
        return managerRepo.findAll().stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public UtilisateurDTO.Response getUtilisateur(UUID id) {
        Utilisateur u = utilisateurRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé"));
        return toResponse(u);
    }

    // ===================== SOLDES =====================

    @Transactional(readOnly = true)
    public List<SoldeCongeDTO> getSoldesEmploye(UUID employeId) {
        int annee = LocalDate.now().getYear();
        return soldeCongeRepo.findByEmployeIdAndAnnee(employeId, annee)
                .stream().map(this::toSoldeDTO).collect(Collectors.toList());
    }

    /**
     * Ajuste manuellement le solde d'un employé (par AdminRH).
     */
    public SoldeCongeDTO ajusterSolde(UUID employeId, UUID typeCongeId, Float nouveauSolde) {
        int annee = LocalDate.now().getYear();
        SoldeConge solde = soldeCongeRepo.findByEmployeIdAndTypeCongeIdAndAnnee(employeId, typeCongeId, annee)
                .orElseThrow(() -> new BusinessException("Solde non trouvé"));

        Float ancienSolde = solde.getSoldeRestant();
        float diff = nouveauSolde - ancienSolde;

        if (diff > 0) {
            solde.crediter(diff);
        } else {
            // Débit direct sans vérification pour ajustement admin
            solde.setSoldeRestant(nouveauSolde);
            solde.setSoldeConsomme(solde.getSoldeInitial() - nouveauSolde);
        }

        SoldeConge saved = soldeCongeRepo.save(solde);

        // Notification à l'employé
        Employe employe = employeRepo.findById(employeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employé non trouvé"));
        notificationService.notifierEmployeSoldeModifie(
                employe, solde.getTypeConge().getLibelle(), ancienSolde, nouveauSolde);

        return toSoldeDTO(saved);
    }

    // ===================== DÉSACTIVATION =====================

    /** Désactive un compte utilisateur */
    public void desactiverCompte(UUID userId) {
        Utilisateur u = utilisateurRepo.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé"));
        u.setStatut(Utilisateur.StatutUtilisateur.INACTIF);
        utilisateurRepo.save(u);
    }

    /** Réactive un compte utilisateur */
    public void activerCompte(UUID userId) {
        Utilisateur u = utilisateurRepo.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé"));
        u.setStatut(Utilisateur.StatutUtilisateur.ACTIF);
        utilisateurRepo.save(u);
    }

    // ===================== MAPPING =====================

    private UtilisateurDTO.Response toResponse(Utilisateur u) {
        UtilisateurDTO.Response.ResponseBuilder builder = UtilisateurDTO.Response.builder()
                .id(u.getId()).nom(u.getNom()).prenom(u.getPrenom())
                .email(u.getEmail()).role(u.getRole().name())
                .statut(u.getStatut().name()).createdAt(u.getCreatedAt());

        if (u instanceof Employe e) {
            builder.matricule(e.getMatricule()).poste(e.getPoste())
                    .departement(e.getDepartement()).dateEntree(e.getDateEntree())
                    .managerId(e.getManager() != null ? e.getManager().getId() : null)
                    .managerNom(e.getManager() != null
                            ? e.getManager().getPrenom() + " " + e.getManager().getNom() : null);
        } else if (u instanceof Manager m) {
            builder.departement(m.getDepartement())
                    .niveauHierarchique(m.getNiveauHierarchique());
        } else if (u instanceof AdminRH a) {
            builder.codeAdmin(a.getCodeAdmin())
                    .departementsGeres(a.getDepartementsGeres());
        }
        return builder.build();
    }

    private SoldeCongeDTO toSoldeDTO(SoldeConge s) {
        return SoldeCongeDTO.builder()
                .id(s.getId())
                .typeCongeId(s.getTypeConge().getId())
                .typeCongeLibelle(s.getTypeConge().getLibelle())
                .typeCongeColor(s.getTypeConge().getCouleur())
                .soldeInitial(s.getSoldeInitial())
                .soldeConsomme(s.getSoldeConsomme())
                .soldeRestant(s.getSoldeRestant())
                .annee(s.getAnnee())
                .build();
    }
}
