package com.pizzapetes.service;

import com.pizzapetes.dto.UserDTO;
import com.pizzapetes.entity.User;
import com.pizzapetes.enums.OrderStatus;
import com.pizzapetes.enums.RoleName;
import com.pizzapetes.repository.NotificationRepository;
import com.pizzapetes.repository.OrderRepository;
import com.pizzapetes.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class UserService {

    private final UserRepository userRepository;

    private final OrderRepository orderRepository;
    private final NotificationRepository notificationRepository;

    // Domaine réservé aux comptes supprimés qui ont un historique
    private static final String DELETED_DOMAIN = "@supprime.invalid";

    public UserService(
            UserRepository userRepository,
            OrderRepository orderRepository,
            NotificationRepository notificationRepository) {
        this.userRepository = userRepository;
        this.orderRepository = orderRepository;
        this.notificationRepository = notificationRepository;
    }

    @Transactional(readOnly = true)
    public List<UserDTO> getAllUsers() {
        return userRepository.findAll()
                .stream()
                .filter(user -> !user.getEmail().endsWith(DELETED_DOMAIN))
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public UserDTO getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Utilisateur introuvable : " + id));

        return convertToDTO(user);
    }

    @Transactional(readOnly = true)
    public UserDTO getUserByEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("Utilisateur introuvable : " + email));

        return convertToDTO(user);
    }

    // Modification d'un utilisateur par l'administrateur
    @Transactional
    public UserDTO updateUser(Long id, UserDTO userDTO) {
        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Utilisateur introuvable : " + id));

        validateEmail(userDTO.getEmail(), user);

        user.setFirstName(userDTO.getFirstName());
        user.setLastName(userDTO.getLastName());
        user.setEmail(userDTO.getEmail());
        user.setPhone(userDTO.getPhone());

        User updatedUser = userRepository.save(user);

        return convertToDTO(updatedUser);
    }

    // Modification du profil de l'utilisateur connecté
    @Transactional
    public UserDTO updateUserByEmail(String authenticatedEmail, UserDTO userDTO) {

        User user = userRepository.findByEmail(authenticatedEmail)
                .orElseThrow(() ->
                        new RuntimeException("Utilisateur introuvable : " + authenticatedEmail));

        validateEmail(userDTO.getEmail(), user);

        user.setFirstName(userDTO.getFirstName());
        user.setLastName(userDTO.getLastName());
        user.setEmail(userDTO.getEmail());
        user.setPhone(userDTO.getPhone());

        if (userDTO.getAddress() != null) {
            user.setAddress(userDTO.getAddress().trim());
        }

        User updatedUser = userRepository.save(user);

        return convertToDTO(updatedUser);
    }

    // Activation / désactivation d'un compte (administrateur)
    @Transactional
    public UserDTO updateUserStatus(Long id, boolean enabled) {
        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Utilisateur introuvable : " + id));

        if (!enabled && user.getRole() != null
                && user.getRole().getName() == com.pizzapetes.enums.RoleName.ADMIN) {
            throw new RuntimeException(
                    "La désactivation d'un compte administrateur est interdite.");
        }

        user.setEnabled(enabled);

        return convertToDTO(userRepository.save(user));
    }

    @Transactional
    public void deleteUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Utilisateur introuvable : " + id));

        if (user.getRole() != null
                && user.getRole().getName() == RoleName.ADMIN) {
            throw new RuntimeException(
                    "La suppression d'un compte administrateur est interdite.");
        }

        var orders = orderRepository.findByUserId(id);

        boolean hasActiveOrder = orders.stream().anyMatch(order ->
                order.getStatus() != OrderStatus.DELIVERED
                        && order.getStatus() != OrderStatus.CANCELLED);

        if (hasActiveOrder) {
            throw new RuntimeException(
                    "Ce client a une commande en cours : terminez-la ou annulez-la d'abord.");
        }

        notificationRepository.deleteAll(
                notificationRepository.findByUserIdOrderByCreatedAtDesc(id));

        if (orders.isEmpty()) {
            userRepository.delete(user);
            return;
        }

        // Le client a des commandes : on garde l'historique des ventes
        // et on efface ses données personnelles
        user.setFirstName("Utilisateur");
        user.setLastName("supprimé");
        user.setEmail("compte-" + id + DELETED_DOMAIN);
        user.setPhone(null);
        user.setAddress("");
        user.setCity("");
        user.setState("");
        user.setResetToken(null);
        user.setResetTokenExpiry(null);
        user.setEnabled(false);
        userRepository.save(user);
    }

    // Vérifier que l'adresse email n'est pas déjà utilisée
    private void validateEmail(String email, User currentUser) {

        if (email == null || email.trim().isEmpty()) {
            throw new RuntimeException("L'adresse email est obligatoire.");
        }

        userRepository.findByEmail(email)
                .ifPresent(existingUser -> {
                    if (!existingUser.getId().equals(currentUser.getId())) {
                        throw new RuntimeException(
                                "Cette adresse email est déjà utilisée."
                        );
                    }
                });
    }

    // Conversion User vers UserDTO
    private UserDTO convertToDTO(User user) {

        String roleName = user.getRole() != null
                ? user.getRole().getName().name()
                : "CLIENT";

        UserDTO dto = new UserDTO(
                user.getId(),
                user.getFirstName(),
                user.getLastName(),
                user.getEmail(),
                user.getPhone(),
                roleName,
                user.isEnabled()
        );
        dto.setAddress(user.getAddress());
        return dto;
    }
}