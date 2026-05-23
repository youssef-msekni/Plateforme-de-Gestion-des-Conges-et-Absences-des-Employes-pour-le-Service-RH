package com.rh.conges.config;

import com.rh.conges.entity.*;
import com.rh.conges.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDate;
import java.util.List;

/**
 * Configuration d'initialisation : charge des données de démo au démarrage
 * si la base de données est vide (première exécution).
 */
@Configuration
@RequiredArgsConstructor
@Slf4j
public class DataInitializer {

    private final PasswordEncoder passwordEncoder;

    @Bean
    public CommandLineRunner initData(
            UtilisateurRepository utilisateurRepo,
            TypeCongeRepository typeCongeRepo,
            EmployeRepository employeRepo,
            ManagerRepository managerRepo,
            SoldeCongeRepository soldeCongeRepo,
            JourFerieRepository jourFerieRepo) {

        return args -> {
            // Ne pas réinitialiser si des données existent déjà
            if (utilisateurRepo.count() > 0) {
                log.info("Données déjà initialisées, démarrage normal.");
                return;
            }

            log.info("=== Initialisation des données de démonstration ===");

            // --- Types de congé ---
            TypeConge congeAnnuel = typeCongeRepo.save(TypeConge.builder()
                    .libelle("Congé Annuel").couleur("#3B82F6").nombreJours(25)
                    .genre("masculin").actif(true).build());

            TypeConge maladieType = typeCongeRepo.save(TypeConge.builder()
                    .libelle("Congé Maladie").couleur("#EF4444").nombreJours(15)
                    .genre("masculin").actif(true).justificatifRequis(true).build());

            TypeConge rttType = typeCongeRepo.save(TypeConge.builder()
                    .libelle("RTT").couleur("#10B981").nombreJours(10)
                    .genre("masculin").actif(true).build());

            TypeConge maternitéType = typeCongeRepo.save(TypeConge.builder()
                    .libelle("Congé Maternité").couleur("#F59E0B").nombreJours(112)
                    .genre("féminin").actif(true).justificatifRequis(true).build());

            log.info("✓ Types de congé créés");

            // --- Admin RH ---
            AdminRH admin = new AdminRH();
            admin.setNom("Dupont");
            admin.setPrenom("Marie");
            admin.setEmail("admin@rh.fr");
            admin.setPassword(passwordEncoder.encode("Admin@123"));
            admin.setRole(Utilisateur.Role.ADMIN_RH);
            admin.setStatut(Utilisateur.StatutUtilisateur.ACTIF);
            admin.setCodeAdmin("ADM001");
            admin.setDepartementsGeres(List.of("IT", "RH", "Finance", "Commercial"));
            utilisateurRepo.save(admin);

            log.info("✓ Admin RH créé : admin@rh.fr / Admin@123");

            // --- Manager ---
            Manager manager = new Manager();
            manager.setNom("Martin");
            manager.setPrenom("Pierre");
            manager.setEmail("manager@rh.fr");
            manager.setPassword(passwordEncoder.encode("Manager@123"));
            manager.setRole(Utilisateur.Role.MANAGER);
            manager.setStatut(Utilisateur.StatutUtilisateur.ACTIF);
            manager.setDepartement("IT");
            manager.setNiveauHierarchique(1);
            Manager savedManager = (Manager) utilisateurRepo.save(manager);

            log.info("✓ Manager créé : manager@rh.fr / Manager@123");

            // --- Employés ---
            Employe employe1 = new Employe();
            employe1.setNom("Bernard");
            employe1.setPrenom("Alice");
            employe1.setEmail("alice@rh.fr");
            employe1.setPassword(passwordEncoder.encode("Employe@123"));
            employe1.setRole(Utilisateur.Role.EMPLOYE);
            employe1.setStatut(Utilisateur.StatutUtilisateur.ACTIF);
            employe1.setMatricule("EMP001");
            employe1.setPoste("Développeur Java");
            employe1.setDepartement("IT");
            employe1.setDateEntree(LocalDate.of(2022, 3, 1));
            employe1.setManager(savedManager);
            Employe savedEmp1 = (Employe) utilisateurRepo.save(employe1);

            Employe employe2 = new Employe();
            employe2.setNom("Moreau");
            employe2.setPrenom("Thomas");
            employe2.setEmail("thomas@rh.fr");
            employe2.setPassword(passwordEncoder.encode("Employe@123"));
            employe2.setRole(Utilisateur.Role.EMPLOYE);
            employe2.setStatut(Utilisateur.StatutUtilisateur.ACTIF);
            employe2.setMatricule("EMP002");
            employe2.setPoste("Analyste");
            employe2.setDepartement("IT");
            employe2.setDateEntree(LocalDate.of(2021, 6, 15));
            employe2.setManager(savedManager);
            Employe savedEmp2 = (Employe) utilisateurRepo.save(employe2);

            log.info("✓ Employés créés : alice@rh.fr, thomas@rh.fr / Employe@123");

            // --- Soldes de congé ---
            int annee = LocalDate.now().getYear();

            // Soldes pour Alice
            createSolde(soldeCongeRepo, savedEmp1, congeAnnuel, 25f, annee);
            createSolde(soldeCongeRepo, savedEmp1, rttType, 10f, annee);
            createSolde(soldeCongeRepo, savedEmp1, maladieType, 15f, annee);

            // Soldes pour Thomas
            createSolde(soldeCongeRepo, savedEmp2, congeAnnuel, 25f, annee);
            createSolde(soldeCongeRepo, savedEmp2, rttType, 10f, annee);
            createSolde(soldeCongeRepo, savedEmp2, maladieType, 15f, annee);

            log.info("✓ Soldes de congé initialisés");

            // --- Jours fériés ---
            List.of(
                    JourFerie.builder().date(LocalDate.of(annee, 1, 1)).libelle("Jour de l'An").annee(annee).build(),
                    JourFerie.builder().date(LocalDate.of(annee, 5, 1)).libelle("Fête du Travail").annee(annee).build(),
                    JourFerie.builder().date(LocalDate.of(annee, 5, 8)).libelle("Victoire 1945").annee(annee).build(),
                    JourFerie.builder().date(LocalDate.of(annee, 7, 14)).libelle("Fête Nationale").annee(annee).build(),
                    JourFerie.builder().date(LocalDate.of(annee, 8, 15)).libelle("Assomption").annee(annee).build(),
                    JourFerie.builder().date(LocalDate.of(annee, 11, 1)).libelle("Toussaint").annee(annee).build(),
                    JourFerie.builder().date(LocalDate.of(annee, 11, 11)).libelle("Armistice").annee(annee).build(),
                    JourFerie.builder().date(LocalDate.of(annee, 12, 25)).libelle("Noël").annee(annee).build()
            ).forEach(jourFerieRepo::save);

            log.info("✓ Jours fériés {} initialisés", annee);
            log.info("=== Initialisation terminée ===");
        };
    }

    private void createSolde(SoldeCongeRepository repo, Employe emp, TypeConge type, Float jours, int annee) {
        SoldeConge solde = SoldeConge.builder()
                .employe(emp).typeConge(type)
                .soldeInitial(jours).soldeConsomme(0f).soldeRestant(jours)
                .annee(annee).build();
        repo.save(solde);
    }
}
