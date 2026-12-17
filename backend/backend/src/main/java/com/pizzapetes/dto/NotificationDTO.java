package com.pizzapetes.dto;

import java.time.LocalDateTime;

public class NotificationDTO {

    private Long id;
    private Long orderId;
    private String message;
    private LocalDateTime createdAt;
    private boolean read;

    public NotificationDTO(
            Long id,
            Long orderId,
            String message,
            LocalDateTime createdAt,
            boolean read
    ) {
        this.id = id;
        this.orderId = orderId;
        this.message = message;
        this.createdAt = createdAt;
        this.read = read;
    }

    public Long getId() {
        return id;
    }

    public Long getOrderId() {
        return orderId;
    }

    public String getMessage() {
        return message;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public boolean isRead() {
        return read;
    }
}