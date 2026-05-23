package com.rh.conges.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

/**
 * DTO pour les soldes de congé retournés au frontend.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SoldeCongeDTO {

    private UUID id;
    private UUID typeCongeId;
    private String typeCongeLibelle;
    private String typeCongeColor;
    private Float soldeInitial;
    private Float soldeConsomme;
    private Float soldeRestant;
    private Integer annee;
}
