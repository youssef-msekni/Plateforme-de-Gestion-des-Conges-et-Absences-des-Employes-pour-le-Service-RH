package com.rh.conges.exception;

/**
 * Exception métier levée pour les violations des règles de gestion.
 * Ex: solde insuffisant, chevauchement de congés, statut invalide.
 */
public class BusinessException extends RuntimeException {
    public BusinessException(String message) {
        super(message);
    }
}
