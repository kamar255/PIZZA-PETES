package com.pizzapetes.controller;

import com.pizzapetes.dto.NotificationDTO;
import com.pizzapetes.service.NotificationService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    // Récupérer toutes les notifications
    @GetMapping
    public ResponseEntity<List<NotificationDTO>> getMyNotifications(
            Principal principal
    ) {
        return ResponseEntity.ok(
                notificationService.getMyNotifications(principal.getName())
        );
    }

    // Récupérer les notifications non lues
    @GetMapping("/unread")
    public ResponseEntity<List<NotificationDTO>> getUnreadNotifications(
            Principal principal
    ) {
        return ResponseEntity.ok(
                notificationService.getUnreadNotifications(principal.getName())
        );
    }

    // Marquer une notification comme lue
    @PatchMapping("/{id}/read")
    public ResponseEntity<NotificationDTO> markAsRead(
            @PathVariable Long id,
            Principal principal
    ) {
        return ResponseEntity.ok(
                notificationService.markAsRead(id, principal.getName())
        );
    }
}