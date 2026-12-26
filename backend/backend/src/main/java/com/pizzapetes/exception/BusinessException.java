package com.pizzapetes.exception;

/** Règle métier non respectée : le message est destiné à l'utilisateur (réponse 400). */
public class BusinessException extends RuntimeException {

    public BusinessException(String message) {
        super(message);
    }
}