package com.rh.conges;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * Point d'entrée principal de l'application Plateforme Gestion Congés RH.
 * Cette application fournit une API REST pour la gestion des congés
 * et absences du personnel d'une entreprise.
 */
@SpringBootApplication
@EnableScheduling
public class CongesApplication {

    public static void main(String[] args) {
        SpringApplication.run(CongesApplication.class, args);
    }
}
