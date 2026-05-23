package com.rh.conges.service.impl;

import com.rh.conges.entity.*;
import com.rh.conges.repository.NotificationRepository;
import com.rh.conges.repository.UtilisateurRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * Service de gestion des notifications in-app et par email.
 * Les envois email sont asynchrones pour ne pas bloquer le thread principal.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final JavaMailSender mailSender;

    /**
     * Notifie le manager qu'une nouvelle demande a été soumise.
     */
    public void notifierManagerNouvelleDemande(DemandeConge demande) {
        if (demande.getManager() == null) return;

        String message = String.format(
                "Nouvelle demande de congé de %s %s (%s) du %s au %s.",
                demande.getEmploye().getPrenom(),
                demande.getEmploye().getNom(),
                demande.getTypeConge().getLibelle(),
                demande.getDateDebut(),
                demande.getDateFin()
        );

        creerNotification(demande.getManager(), Notification.TypeNotification.DEMANDE_SOUMISE,
                message, demande.getId());
        envoyerEmail(demande.getManager().getEmail(), "Nouvelle demande de congé", message);
    }

    /**
     * Notifie tous les AdminRH qu'une demande a été approuvée par le manager.
     */
    public void notifierRhDemandeApprouveeManager(DemandeConge demande) {
        String message = String.format(
                "La demande de %s %s (%s) a été approuvée par son manager et attend votre validation.",
                demande.getEmploye().getPrenom(),
                demande.getEmploye().getNom(),
                demande.getTypeConge().getLibelle()
        );

        List<Utilisateur> admins = utilisateurRepository.findAll().stream()
                .filter(u -> u.getRole() == Utilisateur.Role.ADMIN_RH)
                .toList();

        admins.forEach(admin -> {
            creerNotification(admin, Notification.TypeNotification.DEMANDE_APPROUVEE_MANAGER,
                    message, demande.getId());
            envoyerEmail(admin.getEmail(), "Demande en attente de validation RH", message);
        });
    }

    /**
     * Notifie l'employé que sa demande a été approuvée par le RH.
     */
    public void notifierEmployeDemandeApprouvee(DemandeConge demande) {
        String message = String.format(
                "Votre demande de %s du %s au %s (%d jours) a été approuvée.",
                demande.getTypeConge().getLibelle(),
                demande.getDateDebut(),
                demande.getDateFin(),
                demande.getDureeJours()
        );

        creerNotification(demande.getEmploye(), Notification.TypeNotification.DEMANDE_APPROUVEE_RH,
                message, demande.getId());
        envoyerEmail(demande.getEmploye().getEmail(), "Demande de congé approuvée ✓", message);
    }

    /**
     * Notifie l'employé que sa demande a été refusée.
     */
    public void notifierEmployeDemandeRefusee(DemandeConge demande) {
        String motif = demande.getMotifRefus() != null ? " Motif : " + demande.getMotifRefus() : "";
        String message = String.format(
                "Votre demande de %s du %s au %s a été refusée.%s",
                demande.getTypeConge().getLibelle(),
                demande.getDateDebut(),
                demande.getDateFin(),
                motif
        );

        creerNotification(demande.getEmploye(), Notification.TypeNotification.DEMANDE_REFUSEE,
                message, demande.getId());
        envoyerEmail(demande.getEmploye().getEmail(), "Demande de congé refusée", message);
    }

    /**
     * Notifie l'employé que son solde a été ajusté par le RH.
     */
    public void notifierEmployeSoldeModifie(Employe employe, String typeConge, Float ancienSolde, Float nouveauSolde) {
        String message = String.format(
                "Votre solde de %s a été ajusté : %.1f → %.1f jours.",
                typeConge, ancienSolde, nouveauSolde
        );
        creerNotification(employe, Notification.TypeNotification.SOLDE_MODIFIE, message, null);
        envoyerEmail(employe.getEmail(), "Solde de congé modifié", message);
    }

    /** Crée et persiste une notification en base */
    private void creerNotification(Utilisateur destinataire, Notification.TypeNotification type,
                                   String message, java.util.UUID demandeId) {
        Notification notif = Notification.builder()
                .destinataire(destinataire)
                .type(type)
                .message(message)
                .lu(false)
                .demandeId(demandeId)
                .build();
        notificationRepository.save(notif);
    }

    /** Envoie un email de façon asynchrone */
    @Async
    protected void envoyerEmail(String destinataire, String sujet, String corps) {
        try {
            SimpleMailMessage mail = new SimpleMailMessage();
            mail.setTo(destinataire);
            mail.setSubject("[RH Congés] " + sujet);
            mail.setText(corps);
            mailSender.send(mail);
            log.info("Email envoyé à {} : {}", destinataire, sujet);
        } catch (Exception e) {
            log.warn("Impossible d'envoyer l'email à {} : {}", destinataire, e.getMessage());
        }
    }
}
