package com.rh.conges.service.impl;

import com.rh.conges.dto.DemandeCongeDTO;
import com.rh.conges.entity.*;
import com.rh.conges.exception.BusinessException;
import com.rh.conges.exception.ResourceNotFoundException;
import com.rh.conges.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Service principal de gestion des demandes de congé.
 * Implémente le workflow complet : soumission → approbation manager → approbation RH.
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class DemandeCongeService {

    private final DemandeCongeRepository demandeRepo;
    private final EmployeRepository employeRepo;
    private final ManagerRepository managerRepo;
    private final TypeCongeRepository typeCongeRepo;
    private final SoldeCongeRepository soldeCongeRepo;
    private final JourFerieRepository jourFerieRepo;
    private final NotificationService notificationService;

    // ===================== EMPLOYE =====================

    /**
     * Soumet une nouvelle demande de congé par un employé.
     * Vérifie le solde disponible, l'absence de chevauchement, et le délai de prévenance.
     */
    public DemandeCongeDTO.Response soumettreDemande(UUID employeId, DemandeCongeDTO.Request request) {
        Employe employe = employeRepo.findById(employeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employé non trouvé"));

        TypeConge typeConge = typeCongeRepo.findById(request.getTypeCongeId())
                .orElseThrow(() -> new ResourceNotFoundException("Type de congé non trouvé"));

        if (!typeConge.getActif()) {
            throw new BusinessException("Ce type de congé n'est plus disponible");
        }

        // Validation des dates
        if (request.getDateFin().isBefore(request.getDateDebut())) {
            throw new BusinessException("La date de fin doit être après la date de début");
        }

        // Calcul de la durée en jours ouvrables (hors week-ends et jours fériés)
        int dureeJours = calculerJoursOuvrables(request.getDateDebut(), request.getDateFin());
        if (dureeJours <= 0) {
            throw new BusinessException("La durée calculée est nulle (week-ends/jours fériés uniquement)");
        }

        // Vérification délai de prévenance
        if (typeConge.getDelaiPrevenance() > 0) {
            long joursAvantDebut = LocalDate.now().until(request.getDateDebut()).getDays();
            if (joursAvantDebut < typeConge.getDelaiPrevenance()) {
                throw new BusinessException(String.format(
                        "Un délai de prévenance de %d jours est requis pour ce type de congé",
                        typeConge.getDelaiPrevenance()));
            }
        }

        // Vérification des chevauchements
        List<DemandeConge> chevauchements = demandeRepo.findChevauchements(
                employeId, request.getDateDebut(), request.getDateFin());
        if (!chevauchements.isEmpty()) {
            throw new BusinessException("Vous avez déjà une demande de congé sur cette période");
        }

        // Vérification du solde
        int annee = request.getDateDebut().getYear();
        SoldeConge solde = soldeCongeRepo.findByEmployeIdAndTypeCongeIdAndAnnee(
                employeId, typeConge.getId(), annee)
                .orElseThrow(() -> new BusinessException(
                        "Aucun solde de congé disponible pour ce type en " + annee));

        if (solde.getSoldeRestant() < dureeJours) {
            throw new BusinessException(String.format(
                    "Solde insuffisant : %.1f jours disponibles, %d jours demandés",
                    solde.getSoldeRestant(), dureeJours));
        }

        // Création de la demande
        DemandeConge demande = DemandeConge.builder()
                .employe(employe)
                .typeConge(typeConge)
                .manager(employe.getManager())
                .dateDebut(request.getDateDebut())
                .dateFin(request.getDateFin())
                .dureeJours(dureeJours)
                .statut(DemandeConge.Statut.EN_ATTENTE_MANAGER)
                .commentaire(request.getCommentaire())
                .build();

        DemandeConge saved = demandeRepo.save(demande);
        log.info("Demande {} créée par {} pour {} jours", saved.getId(), employe.getEmail(), dureeJours);

        // Notification au manager
        notificationService.notifierManagerNouvelleDemande(saved);

        return toResponse(saved);
    }

    /**
     * Annule une demande en attente (par l'employé propriétaire).
     */
    public DemandeCongeDTO.Response annulerDemande(UUID demandeId, UUID employeId) {
        DemandeConge demande = demandeRepo.findById(demandeId)
                .orElseThrow(() -> new ResourceNotFoundException("Demande non trouvée"));

        if (!demande.getEmploye().getId().equals(employeId)) {
            throw new BusinessException("Vous ne pouvez annuler que vos propres demandes");
        }

        if (demande.getStatut() == DemandeConge.Statut.APPROUVE) {
            // Remboursement du solde si déjà approuvée
            int annee = demande.getDateDebut().getYear();
            soldeCongeRepo.findByEmployeIdAndTypeCongeIdAndAnnee(
                    employeId, demande.getTypeConge().getId(), annee)
                    .ifPresent(s -> {
                        s.rembourser(demande.getDureeJours().floatValue());
                        soldeCongeRepo.save(s);
                    });
        }

        if (demande.getStatut() == DemandeConge.Statut.REFUSE ||
            demande.getStatut() == DemandeConge.Statut.ANNULE) {
            throw new BusinessException("Cette demande ne peut plus être annulée");
        }

        demande.setStatut(DemandeConge.Statut.ANNULE);
        demande.setDateTraitement(LocalDateTime.now());
        return toResponse(demandeRepo.save(demande));
    }

    // ===================== MANAGER =====================

    /**
     * Approbation de 1er niveau par le manager.
     * Passe la demande en EN_ATTENTE_RH.
     */
    public DemandeCongeDTO.Response approuverParManager(UUID demandeId, UUID managerId) {
        DemandeConge demande = demandeRepo.findById(demandeId)
                .orElseThrow(() -> new ResourceNotFoundException("Demande non trouvée"));

        if (!demande.getStatut().equals(DemandeConge.Statut.EN_ATTENTE_MANAGER)) {
            throw new BusinessException("Cette demande n'est pas en attente d'approbation manager");
        }

        // Vérifier que le manager est bien responsable de l'employé
        if (demande.getManager() != null && !demande.getManager().getId().equals(managerId)) {
            throw new BusinessException("Vous n'êtes pas le manager de cet employé");
        }

        demande.setStatut(DemandeConge.Statut.EN_ATTENTE_RH);
        demande.setDateTraitement(LocalDateTime.now());
        DemandeConge saved = demandeRepo.save(demande);

        log.info("Demande {} approuvée par manager {}", demandeId, managerId);
        notificationService.notifierRhDemandeApprouveeManager(saved);

        return toResponse(saved);
    }

    /**
     * Refus par le manager avec motif obligatoire.
     */
    public DemandeCongeDTO.Response refuserParManager(UUID demandeId, UUID managerId, String motifRefus) {
        DemandeConge demande = demandeRepo.findById(demandeId)
                .orElseThrow(() -> new ResourceNotFoundException("Demande non trouvée"));

        if (!demande.getStatut().equals(DemandeConge.Statut.EN_ATTENTE_MANAGER)) {
            throw new BusinessException("Cette demande n'est pas en attente d'approbation manager");
        }

        demande.setStatut(DemandeConge.Statut.REFUSE);
        demande.setMotifRefus(motifRefus);
        demande.setDateTraitement(LocalDateTime.now());
        DemandeConge saved = demandeRepo.save(demande);

        notificationService.notifierEmployeDemandeRefusee(saved);
        return toResponse(saved);
    }

    // ===================== ADMIN RH =====================

    /**
     * Approbation finale par le RH.
     * Débite le solde de l'employé.
     */
    public DemandeCongeDTO.Response approuverParRH(UUID demandeId) {
        DemandeConge demande = demandeRepo.findById(demandeId)
                .orElseThrow(() -> new ResourceNotFoundException("Demande non trouvée"));

        if (!demande.getStatut().equals(DemandeConge.Statut.EN_ATTENTE_RH)) {
            throw new BusinessException("Cette demande n'est pas en attente de validation RH");
        }

        // Débit du solde
        int annee = demande.getDateDebut().getYear();
        SoldeConge solde = soldeCongeRepo.findByEmployeIdAndTypeCongeIdAndAnnee(
                demande.getEmploye().getId(), demande.getTypeConge().getId(), annee)
                .orElseThrow(() -> new BusinessException("Solde introuvable"));

        solde.debiter(demande.getDureeJours().floatValue());
        soldeCongeRepo.save(solde);

        demande.setStatut(DemandeConge.Statut.APPROUVE);
        demande.setDateTraitement(LocalDateTime.now());
        DemandeConge saved = demandeRepo.save(demande);

        log.info("Demande {} approuvée par RH, solde débité de {} jours", demandeId, demande.getDureeJours());
        notificationService.notifierEmployeDemandeApprouvee(saved);

        return toResponse(saved);
    }

    /**
     * Refus par le RH avec motif.
     */
    public DemandeCongeDTO.Response refuserParRH(UUID demandeId, String motifRefus) {
        DemandeConge demande = demandeRepo.findById(demandeId)
                .orElseThrow(() -> new ResourceNotFoundException("Demande non trouvée"));

        if (!demande.getStatut().equals(DemandeConge.Statut.EN_ATTENTE_RH)) {
            throw new BusinessException("Cette demande n'est pas en attente de validation RH");
        }

        demande.setStatut(DemandeConge.Statut.REFUSE);
        demande.setMotifRefus(motifRefus);
        demande.setDateTraitement(LocalDateTime.now());
        DemandeConge saved = demandeRepo.save(demande);

        notificationService.notifierEmployeDemandeRefusee(saved);
        return toResponse(saved);
    }

    // ===================== LECTURE =====================

    @Transactional(readOnly = true)
    public List<DemandeCongeDTO.Response> getDemandesEmploye(UUID employeId) {
        return demandeRepo.findByEmployeId(employeId).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<DemandeCongeDTO.Response> getDemandesEnAttenteManager(UUID managerId) {
        return demandeRepo.findByManagerIdAndStatut(managerId, DemandeConge.Statut.EN_ATTENTE_MANAGER)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<DemandeCongeDTO.Response> getDemandesEnAttenteRH() {
        return demandeRepo.findByStatut(DemandeConge.Statut.EN_ATTENTE_RH)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<DemandeCongeDTO.Response> getToutesDemandes() {
        return demandeRepo.findAll().stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public DemandeCongeDTO.Response getDemande(UUID demandeId) {
        return toResponse(demandeRepo.findById(demandeId)
                .orElseThrow(() -> new ResourceNotFoundException("Demande non trouvée")));
    }

    // ===================== UTILITAIRES =====================

    /**
     * Calcule le nombre de jours ouvrables entre deux dates (hors week-ends et jours fériés).
     */
    private int calculerJoursOuvrables(LocalDate debut, LocalDate fin) {
        List<LocalDate> joursFeries = jourFerieRepo.findByDateBetween(debut, fin)
                .stream().map(JourFerie::getDate).toList();

        int count = 0;
        LocalDate date = debut;
        while (!date.isAfter(fin)) {
            DayOfWeek dow = date.getDayOfWeek();
            if (dow != DayOfWeek.SATURDAY && dow != DayOfWeek.SUNDAY
                    && !joursFeries.contains(date)) {
                count++;
            }
            date = date.plusDays(1);
        }
        return count;
    }

    /** Convertit une entité DemandeConge en DTO Response */
    private DemandeCongeDTO.Response toResponse(DemandeConge d) {
        return DemandeCongeDTO.Response.builder()
                .id(d.getId())
                .employeId(d.getEmploye().getId())
                .employeNom(d.getEmploye().getNom())
                .employePrenom(d.getEmploye().getPrenom())
                .employeMatricule(d.getEmploye().getMatricule())
                .employeDepartement(d.getEmploye().getDepartement())
                .typeCongeId(d.getTypeConge().getId())
                .typeCongeLibelle(d.getTypeConge().getLibelle())
                .typeCongeColor(d.getTypeConge().getCouleur())
                .dateDebut(d.getDateDebut())
                .dateFin(d.getDateFin())
                .dureeJours(d.getDureeJours())
                .statut(d.getStatut())
                .motifRefus(d.getMotifRefus())
                .commentaire(d.getCommentaire())
                .managerNom(d.getManager() != null
                        ? d.getManager().getPrenom() + " " + d.getManager().getNom() : null)
                .pdfGenere(d.getPdfGenere())
                .createdAt(d.getCreatedAt())
                .updatedAt(d.getUpdatedAt())
                .dateTraitement(d.getDateTraitement())
                .build();
    }
}
