package com.rh.conges.exception;

/**
 * Exception levée quand une ressource demandée n'existe pas en base.
 * Génère un HTTP 404 via le GlobalExceptionHandler.
 */
public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String message) {
        super(message);
    }
}
