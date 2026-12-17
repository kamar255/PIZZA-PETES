package com.pizzapetes.service;

import com.pizzapetes.dto.NotificationDTO;
import com.pizzapetes.entity.Notification;
import com.pizzapetes.entity.User;
import com.pizzapetes.repository.NotificationRepository;
import com.pizzapetes.repository.UserRepository;

import jakarta.transaction.Transactional;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@Transactional
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationService(
            NotificationRepository notificationRepository,
            UserRepository userRepository
    ) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    // Récupérer toutes les notifications du client
    public List<NotificationDTO> getMyNotifications(String email) {

        User user = getUserByEmail(email);

        return notificationRepository
                .findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    // Récupérer les notifications non lues
    public List<NotificationDTO> getUnreadNotifications(String email) {

        User user = getUserByEmail(email);

        return notificationRepository
                .findByUserIdAndReadFalseOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    // Marquer une notification comme lue
    public NotificationDTO markAsRead(Long id, String email) {

        User user = getUserByEmail(email);

        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Notification introuvable"
                ));

        if (!notification.getUser().getId().equals(user.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Vous ne pouvez pas modifier cette notification"
            );
        }

        notification.setRead(true);

        return convertToDTO(notificationRepository.save(notification));
    }

    // Vérifier l'utilisateur connecté
    private User getUserByEmail(String email) {

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Utilisateur introuvable"
                ));
    }

    // Convertir Notification en NotificationDTO
    private NotificationDTO convertToDTO(Notification notification) {

        return new NotificationDTO(
                notification.getId(),
                notification.getOrder().getId(),
                notification.getMessage(),
                notification.getCreatedAt(),
                notification.isRead()
        );
    }
}