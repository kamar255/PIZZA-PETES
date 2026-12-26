package com.pizzapetes.service;

import com.pizzapetes.dto.UserMapper;
import com.pizzapetes.exception.BusinessException;
import com.pizzapetes.exception.ResourceNotFoundException;
import com.pizzapetes.util.EmailUtils;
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
                .map(UserMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public UserDTO getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Utilisateur introuvable : " + id));

        return UserMapper.toDTO(user);
    }

    @Transactional(readOnly = true)
    public UserDTO getUserByEmail(String email) {
        User user = userRepository.findByLogin(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Utilisateur introuvable : " + email));

        return UserMapper.toDTO(user);
    }

    // Modification d'un utilisateur par l'administrateur
    @Transactional
    public UserDTO updateUser(Long id, UserDTO userDTO) {
        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Utilisateur introuvable : " + id));

        validateEmail(userDTO.getEmail(), user);

        user.setFirstName(userDTO.getFirstName());
        user.setLastName(userDTO.getLastName());
        user.setEmail(EmailUtils.normalize(userDTO.getEmail()));
        user.setPhone(userDTO.getPhone());

        User updatedUser = userRepository.save(user);

        return UserMapper.toDTO(updatedUser);
    }

    // Modification du profil de l'utilisateur connecté
    @Transactional
    public UserDTO updateUserByEmail(String authenticatedEmail, UserDTO userDTO) {

        User user = userRepository.findByEmail(authenticatedEmail)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Utilisateur introuvable : " + authenticatedEmail));

        validateEmail(userDTO.getEmail(), user);

        user.setFirstName(userDTO.getFirstName());
        user.setLastName(userDTO.getLastName());
        user.setEmail(EmailUtils.normalize(userDTO.getEmail()));
        user.setPhone(userDTO.getPhone());

        if (userDTO.getAddress() != null) {
            user.setAddress(userDTO.getAddress().trim());
        }

        User updatedUser = userRepository.save(user);

        return UserMapper.toDTO(updatedUser);
    }

    // Activation / désactivation d'un compte (administrateur)
    @Transactional
    public UserDTO updateUserStatus(Long id, boolean enabled) {
        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Utilisateur introuvable : " + id));

        if (!enabled && user.getRole() != null
                && user.getRole().getName() == com.pizzapetes.enums.RoleName.ADMIN) {
            throw new BusinessException(
                    "La désactivation d'un compte administrateur est interdite.");
        }

        user.setEnabled(enabled);

        return UserMapper.toDTO(userRepository.save(user));
    }

    @Transactional
    public void deleteUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Utilisateur introuvable : " + id));

        if (user.getRole() != null
                && user.getRole().getName() == RoleName.ADMIN) {
            throw new BusinessException(
                    "La suppression d'un compte administrateur est interdite.");
        }

        var orders = orderRepository.findByUserId(id);

        boolean hasActiveOrder = orders.stream().anyMatch(order ->
                order.getStatus() != OrderStatus.DELIVERED
                        && order.getStatus() != OrderStatus.CANCELLED);

        if (hasActiveOrder) {
            throw new BusinessException(
                    "Ce client a une commande en cours : terminez-la ou annulez-la d'abord.");
        }

        notificationRepository.deleteAll(
                notificationRepository.findByUserIdOrderByCreatedAtDesc(id));

        if (orders.isEmpty() && !orderRepository.existsByDeliveryPersonId(id)) {
            userRepository.delete(user);
            return;
        }

        // Compte lié à des commandes (client ou livreur) : on garde l'historique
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
            throw new BusinessException("L'adresse email est obligatoire.");
        }

        if (!EmailUtils.isValid(EmailUtils.normalize(email))) {
            throw new BusinessException("Le format de l'adresse email est invalide.");
        }

        userRepository.findByLogin(EmailUtils.normalize(email))
                .ifPresent(existingUser -> {
                    if (!existingUser.getId().equals(currentUser.getId())) {
                        throw new BusinessException(
                                "Cette adresse email est déjà utilisée."
                        );
                    }
                });
    }
}