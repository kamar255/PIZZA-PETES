package com.pizzapetes.enums;

import java.util.Set;

public enum OrderStatus {

    PENDING,
    CONFIRMED,
    PREPARING,
    READY,
    OUT_FOR_DELIVERY,
    DELIVERED,
    CANCELLED;

    /** Statuts autorisés juste après celui-ci. */
    public Set<OrderStatus> nextStatuses(boolean pickup) {
        return switch (this) {
            case PENDING -> Set.of(CONFIRMED, CANCELLED);
            case CONFIRMED -> Set.of(PREPARING, CANCELLED);
            case PREPARING -> Set.of(READY, CANCELLED);
            case READY -> Set.of(pickup ? DELIVERED : OUT_FOR_DELIVERY, CANCELLED);
            case OUT_FOR_DELIVERY -> Set.of(DELIVERED, CANCELLED);
            case DELIVERED, CANCELLED -> Set.of();
        };
    }

    /** Retour autorisé pour rectifier une erreur de saisie de l'administrateur. */
    public Set<OrderStatus> correctionStatuses(boolean pickup) {
        return switch (this) {
            case PENDING -> Set.of();
            case CONFIRMED, CANCELLED -> Set.of(PENDING);
            case PREPARING -> Set.of(CONFIRMED);
            case READY -> Set.of(PREPARING);
            case OUT_FOR_DELIVERY -> Set.of(READY);
            case DELIVERED -> Set.of(pickup ? READY : OUT_FOR_DELIVERY);
        };
    }
}