package com.rh.conges.controller;

import com.rh.conges.entity.TypeConge;
import com.rh.conges.repository.JourFerieRepository;
import com.rh.conges.repository.TypeCongeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Contrôleur public pour les ressources communes (types de congé actifs, jours fériés).
 * Accessible sans authentification pour alimenter les formulaires.
 */
@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
public class PublicController {

    private final TypeCongeRepository typeCongeRepo;
    private final JourFerieRepository jourFerieRepo;

    /** Retourne la liste des types de congé actifs (pour le formulaire de demande) */
    @GetMapping("/types-conge")
    public ResponseEntity<List<TypeConge>> getTypesActifs() {
        return ResponseEntity.ok(typeCongeRepo.findByActifTrue());
    }
}
