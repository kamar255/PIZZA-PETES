package com.pizzapetes.service;

import com.pizzapetes.dto.UserMapper;
import com.pizzapetes.dto.CreateOrderRequest;
import com.pizzapetes.dto.OrderDTO;
import com.pizzapetes.dto.OrderItemDTO;
import com.pizzapetes.dto.OrderItemRequest;
import com.pizzapetes.dto.ToppingDTO;
import com.pizzapetes.dto.UserDTO;

import com.pizzapetes.entity.CustomerOrder;
import com.pizzapetes.entity.Dough;
import com.pizzapetes.entity.OrderItem;
import com.pizzapetes.entity.OrderItemTopping;
import com.pizzapetes.entity.Pizza;
import com.pizzapetes.entity.Size;
import com.pizzapetes.entity.Topping;
import com.pizzapetes.entity.User;
import com.pizzapetes.entity.Notification;

import com.pizzapetes.enums.OrderStatus;
import com.pizzapetes.enums.RoleName;

import com.pizzapetes.repository.DoughRepository;
import com.pizzapetes.repository.OrderRepository;
import com.pizzapetes.repository.PizzaRepository;
import com.pizzapetes.repository.SizeRepository;
import com.pizzapetes.repository.ToppingRepository;
import com.pizzapetes.repository.UserRepository;
import com.pizzapetes.repository.NotificationRepository;

import jakarta.transaction.Transactional;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@Transactional
public class OrderService {

    private static final int MAX_QUANTITY = 20;

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final PizzaRepository pizzaRepository;
    private final SizeRepository sizeRepository;
    private final DoughRepository doughRepository;
    private final ToppingRepository toppingRepository;
    private final NotificationRepository notificationRepository;

    public OrderService(
            OrderRepository orderRepository,
            UserRepository userRepository,
            PizzaRepository pizzaRepository,
            SizeRepository sizeRepository,
            DoughRepository doughRepository,
            ToppingRepository toppingRepository,
            NotificationRepository notificationRepository
    ) {
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
        this.pizzaRepository = pizzaRepository;
        this.sizeRepository = sizeRepository;
        this.doughRepository = doughRepository;
        this.toppingRepository = toppingRepository;
        this.notificationRepository = notificationRepository;
    }

    // CREER UNE COMMANDE
    public OrderDTO createOrder(
            CreateOrderRequest request,
            String authenticatedEmail
    ) {

        if (request == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Données de commande manquantes"
            );
        }

        User user = userRepository.findByEmail(authenticatedEmail)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Utilisateur introuvable"
                ));

        String orderType = request.getOrderType();

        if (orderType == null ||
                (!orderType.equalsIgnoreCase("DELIVERY")
                        && !orderType.equalsIgnoreCase("PICKUP"))) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Type de commande invalide"
            );
        }

        if (orderType.equalsIgnoreCase("DELIVERY")
                && (request.getDeliveryAddress() == null
                || request.getDeliveryAddress().isBlank())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "L'adresse de livraison est obligatoire"
            );
        }

        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La commande doit contenir au moins une pizza"
            );
        }

        CustomerOrder order = new CustomerOrder();
        order.setUser(user);
        order.setStatus(OrderStatus.PENDING);
        order.setOrderDate(LocalDateTime.now());
        order.setOrderType(orderType.toUpperCase());
        order.setDeliveryAddress(
                orderType.equalsIgnoreCase("DELIVERY")
                        ? request.getDeliveryAddress().trim()
                        : null
        );

        BigDecimal totalPrice = BigDecimal.ZERO;

        for (OrderItemRequest itemRequest : request.getItems()) {

            if (itemRequest == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Un article de la commande est invalide"
                );
            }

            if (itemRequest.getQuantity() == null
                    || itemRequest.getQuantity() <= 0) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "La quantité doit être supérieure à zéro"
                );
            }

            if (itemRequest.getQuantity() > MAX_QUANTITY) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "La quantité est limitée à " + MAX_QUANTITY + " par article"
                );
            }

            if (itemRequest.getPizzaId() == null
                    || itemRequest.getSizeId() == null
                    || itemRequest.getDoughId() == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Pizza, taille et pâte sont obligatoires"
                );
            }

            Pizza pizza = pizzaRepository.findById(itemRequest.getPizzaId())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Pizza introuvable"
                    ));

            Size size = sizeRepository.findById(itemRequest.getSizeId())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Taille introuvable"
                    ));

            Dough dough = doughRepository.findById(itemRequest.getDoughId())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Pâte introuvable"
                    ));

            if (!pizza.isAvailable()
                    || !size.isAvailable()
                    || !dough.isAvailable()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Un des choix sélectionnés n'est plus disponible"
                );
            }

            BigDecimal unitPrice = pizza.getPrice()
                    .add(size.getExtraPrice())
                    .add(dough.getExtraPrice());

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setPizza(pizza);
            orderItem.setSize(size);
            orderItem.setDough(dough);
            orderItem.setQuantity(itemRequest.getQuantity());

            List<Long> toppingIds = itemRequest.getToppingIds();

            if (toppingIds != null && !toppingIds.isEmpty()) {

                Set<Long> uniqueIds = new HashSet<>(toppingIds);

                if (uniqueIds.size() != toppingIds.size()) {
                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Une garniture ne peut pas être sélectionnée plusieurs fois"
                    );
                }

                for (Long toppingId : uniqueIds) {

                    if (toppingId == null) {
                        throw new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "Identifiant de garniture invalide"
                        );
                    }

                    Topping topping = toppingRepository.findById(toppingId)
                            .orElseThrow(() -> new ResponseStatusException(
                                    HttpStatus.NOT_FOUND,
                                    "Garniture introuvable"
                            ));

                    if (!topping.isAvailable()) {
                        throw new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "La garniture " + topping.getName()
                                        + " n'est plus disponible"
                        );
                    }

                    unitPrice = unitPrice.add(topping.getPrice());

                    OrderItemTopping itemTopping = new OrderItemTopping();
                    itemTopping.setTopping(topping);
                    itemTopping.setPriceAtPurchase(topping.getPrice());

                    orderItem.addTopping(itemTopping);
                }
            }

            BigDecimal subtotal = unitPrice.multiply(
                    BigDecimal.valueOf(itemRequest.getQuantity())
            );

            orderItem.setUnitPrice(unitPrice);
            orderItem.setSubtotal(subtotal);

            order.addItem(orderItem);

            totalPrice = totalPrice.add(subtotal);
        }

        order.setTotalPrice(totalPrice);

        CustomerOrder savedOrder = orderRepository.save(order);

        // Notification pour tous les administrateurs
        createAdminNotifications(
                savedOrder,
                "Nouvelle commande #" + savedOrder.getId()
                        + " reçue de " + user.getFirstName()
                        + " " + user.getLastName() + "."
        );

        return convertToDTO(savedOrder);
    }

    // RECUPERER TOUTES LES COMMANDES
    public List<OrderDTO> getAllOrders() {

        return orderRepository.findAllByOrderByOrderDateDesc()
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    // RECUPERER LES COMMANDES DU CLIENT CONNECTE (PAR EMAIL)
    public List<OrderDTO> getMyOrders(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Utilisateur introuvable"
                ));

        return getOrdersByUserId(user.getId());
    }

    // PIZZA FAVORITE DU CLIENT : la pizza (avec taille et pâte) la plus commandée
    public OrderItemDTO getFavoritePizza(String email) {

        java.util.Map<String, OrderItemDTO> grouped = new java.util.HashMap<>();
        java.util.Map<String, Integer> totals = new java.util.HashMap<>();

        for (OrderDTO order : getMyOrders(email)) {

            if (order.getStatus() == OrderStatus.CANCELLED
                    || order.getItems() == null) {
                continue;
            }

            for (OrderItemDTO item : order.getItems()) {
                String key = item.getPizzaId() + "-" + item.getSizeId()
                        + "-" + item.getDoughId() + "-"
                        + item.getToppings().stream()
                        .map(ToppingDTO::getId).sorted().toList();

                grouped.putIfAbsent(key, item);
                totals.merge(key,
                        item.getQuantity() == null ? 0 : item.getQuantity(),
                        Integer::sum);
            }
        }

        String bestKey = totals.entrySet().stream()
                .max(java.util.Map.Entry.comparingByValue())
                .map(java.util.Map.Entry::getKey)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Aucune commande trouvée : pas encore de pizza favorite"
                ));

        OrderItemDTO best = grouped.get(bestKey);
        best.setQuantity(totals.get(bestKey));

        return best;
    }

    // RECUPERER UNE COMMANDE : ADMIN OU PROPRIETAIRE DE LA COMMANDE
    public OrderDTO getOrderForUser(Long id, String email, boolean isAdmin) {

        OrderDTO order = getOrderById(id);

        if (!isAdmin
                && (order.getUser() == null
                || order.getUser().getEmail() == null
                || !order.getUser().getEmail().equalsIgnoreCase(email))) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Accès refusé à cette commande"
            );
        }

        return order;
    }

    // RECUPERER LES COMMANDES D'UN UTILISATEUR PAR ID
    public List<OrderDTO> getOrdersByUserId(Long userId) {

        if (userId == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Identifiant utilisateur invalide"
            );
        }

        return orderRepository.findByUserId(userId)
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    // RECUPERER LES COMMANDES PAR STATUT
    public List<OrderDTO> getOrdersByStatus(OrderStatus status) {

        if (status == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Statut de commande invalide"
            );
        }

        return orderRepository.findByStatus(status)
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    // RECUPERER UNE COMMANDE PAR ID
    public OrderDTO getOrderById(Long id) {

        CustomerOrder order = orderRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Commande introuvable"
                ));

        return convertToDTO(order);
    }

    // CREER UNE NOTIFICATION POUR LE CLIENT
    private void createOrderNotification(CustomerOrder order, String message) {

        Notification notification = new Notification();

        notification.setUser(order.getUser());
        notification.setOrder(order);
        notification.setMessage(message);

        notificationRepository.save(notification);
    }

    // CREER UNE NOTIFICATION POUR TOUS LES ADMINISTRATEURS
    private void createAdminNotifications(
            CustomerOrder order,
            String message
    ) {

        List<User> admins =
                userRepository.findByRole_Name(RoleName.ADMIN);

        for (User admin : admins) {

            Notification notification = new Notification();

            notification.setUser(admin);
            notification.setOrder(order);
            notification.setMessage(message);

            notificationRepository.save(notification);
        }
    }

    // Récupérer les commandes prêtes pour livraison
    public List<OrderDTO> getReadyDeliveryOrders(String email) {

        User current = findUser(email);

        // Commandes prêtes + commandes déjà en cours de livraison,
        // afin que le livreur puisse toujours cliquer sur « Livrée »
        List<CustomerOrder> orders = new ArrayList<>();

        orders.addAll(
                orderRepository.findByOrderTypeIgnoreCaseAndStatus(
                        "DELIVERY", OrderStatus.READY)
        );
        orders.addAll(
                orderRepository.findByOrderTypeIgnoreCaseAndStatus(
                        "DELIVERY", OrderStatus.OUT_FOR_DELIVERY)
        );

        // Un livreur ne voit pas les livraisons démarrées par un collègue
        return orders.stream()
                .filter(order -> !isAssignedToAnotherDriver(order, current))
                .map(this::convertToDTO)
                .toList();
    }

    private User findUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Utilisateur introuvable"
                ));
    }

    private boolean isDriver(User user) {
        return user.getRole() != null
                && user.getRole().getName() == RoleName.LIVREUR;
    }

    private boolean isAssignedToAnotherDriver(CustomerOrder order, User current) {
        User assigned = order.getDeliveryPerson();
        return isDriver(current)
                && assigned != null
                && !assigned.getEmail().equalsIgnoreCase(current.getEmail());
    }

    // Prévenir les livreurs actifs
    private void createDriverNotifications(CustomerOrder order, String message) {

        for (User driver : userRepository.findByRole_Name(RoleName.LIVREUR)) {
            if (driver.isEnabled()) {
                createNotification(driver, order, message);
            }
        }
    }

    private void createNotification(User recipient, CustomerOrder order, String message) {

        Notification notification = new Notification();

        notification.setUser(recipient);
        notification.setOrder(order);
        notification.setMessage(message);

        notificationRepository.save(notification);
    }

    // AJOUTER / RETIRER UNE COMMANDE DES FAVORIS (propriétaire uniquement)
    public OrderDTO toggleFavorite(Long id, String email) {

        CustomerOrder order = orderRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Commande introuvable"
                ));

        if (order.getUser() == null
                || order.getUser().getEmail() == null
                || !order.getUser().getEmail().equalsIgnoreCase(email)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Accès refusé à cette commande"
            );
        }

        order.setFavorite(!order.isFavorite());

        return convertToDTO(orderRepository.save(order));
    }

    // COMMANDES FAVORITES DU CLIENT CONNECTE
    public List<OrderDTO> getFavoriteOrders(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Utilisateur introuvable"
                ));

        return orderRepository
                .findByUserIdAndFavoriteTrueOrderByOrderDateDesc(user.getId())
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    // COMMENCER LA LIVRAISON D'UNE COMMANDE
    public OrderDTO startDelivery(Long id, String email) {

        CustomerOrder order = orderRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Commande introuvable"
                ));

        if (!"DELIVERY".equalsIgnoreCase(order.getOrderType())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cette commande n'est pas une commande de livraison"
            );
        }

        if (order.getStatus() != OrderStatus.READY) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La commande doit être prête avant la livraison"
            );
        }

        User current = findUser(email);

        // La course est affectée au livreur qui la démarre
        if (isDriver(current)) {
            order.setDeliveryPerson(current);
        }

        order.setStatus(OrderStatus.OUT_FOR_DELIVERY);

        CustomerOrder savedOrder = orderRepository.save(order);

        // Notification pour le client
        createOrderNotification(
                savedOrder,
                "Votre commande #" + savedOrder.getId()
                        + " est en cours de livraison."
        );

        // Notification pour les administrateurs
        createAdminNotifications(
                savedOrder,
                "La commande #" + savedOrder.getId()
                        + " est maintenant en cours de livraison."
        );

        return convertToDTO(savedOrder);
    }

    // TERMINER LA LIVRAISON D'UNE COMMANDE
    public OrderDTO completeDelivery(Long id, String email) {

        CustomerOrder order = orderRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Commande introuvable"
                ));

        if (!"DELIVERY".equalsIgnoreCase(order.getOrderType())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cette commande n'est pas une commande de livraison"
            );
        }

        if (order.getStatus() != OrderStatus.OUT_FOR_DELIVERY) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La commande doit être en livraison"
            );
        }

        if (isAssignedToAnotherDriver(order, findUser(email))) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Cette livraison est affectée à un autre livreur"
            );
        }

        order.setStatus(OrderStatus.DELIVERED);

        CustomerOrder savedOrder = orderRepository.save(order);

        // Notification pour le client
        createOrderNotification(
                savedOrder,
                "Votre commande #" + savedOrder.getId()
                        + " a été livrée."
        );

        // Notification pour les administrateurs
        createAdminNotifications(
                savedOrder,
                "La commande #" + savedOrder.getId()
                        + " a été livrée."
        );

        return convertToDTO(savedOrder);
    }

    // MODIFIER LE STATUT D'UNE COMMANDE
    public OrderDTO updateOrderStatus(Long id, OrderStatus status) {

        CustomerOrder order = orderRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Commande introuvable"
                ));

        if (status == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Statut invalide"
            );
        }

        OrderStatus oldStatus = order.getStatus();

        boolean pickup = "PICKUP".equalsIgnoreCase(order.getOrderType());

        boolean correction = oldStatus.correctionStatuses(pickup).contains(status);

        if (oldStatus != status && !correction
                && !oldStatus.nextStatuses(pickup).contains(status)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Changement de statut interdit : " + oldStatus + " vers " + status
            );
        }

        order.setStatus(status);

        // Retour avant la livraison : la course n'est plus affectée
        if (correction && status != OrderStatus.OUT_FOR_DELIVERY
                && status != OrderStatus.DELIVERED) {
            order.setDeliveryPerson(null);
        }

        CustomerOrder savedOrder = orderRepository.save(order);

        // Envoyer les notifications uniquement si le statut a changé
        if (oldStatus != status) {

            // Notification pour les administrateurs
            createAdminNotifications(
                    savedOrder,
                    "Le statut de la commande #" + savedOrder.getId()
                            + " a changé : " + status.name() + "."
            );

            if (status == OrderStatus.READY && !pickup) {
                createDriverNotifications(
                        savedOrder,
                        "La commande #" + savedOrder.getId()
                                + " est prête à être livrée."
                );
            }

            if (status == OrderStatus.CANCELLED
                    && savedOrder.getDeliveryPerson() != null) {
                createNotification(
                        savedOrder.getDeliveryPerson(),
                        savedOrder,
                        "La commande #" + savedOrder.getId() + " a été annulée."
                );
            }

            notifyClient(savedOrder, oldStatus, status, pickup, correction);
        }

        return convertToDTO(savedOrder);
    }

    // Message au client selon le type de commande
    private void notifyClient(CustomerOrder order, OrderStatus oldStatus,
                              OrderStatus status, boolean pickup,
                              boolean correction) {

        String prefix = "Votre commande #" + order.getId();
        String message = null;

        if (correction) {
            // Prévenir seulement si le client avait été informé de l'ancien statut
            boolean wasNotified = oldStatus == OrderStatus.DELIVERED
                    || oldStatus == OrderStatus.OUT_FOR_DELIVERY
                    || (pickup && oldStatus == OrderStatus.READY);

            if (wasNotified) {
                message = prefix + " : le statut précédent a été corrigé par la pizzeria.";
            }
        } else if (status == OrderStatus.READY && pickup) {
            message = prefix + " est prête : vous pouvez venir la récupérer.";
        } else if (status == OrderStatus.OUT_FOR_DELIVERY) {
            message = prefix + " est en cours de livraison.";
        } else if (status == OrderStatus.DELIVERED) {
            message = prefix + (pickup ? " a été récupérée." : " a été livrée.");
        }

        if (message != null) {
            createOrderNotification(order, message);
        }
    }

    // SUPPRIMER UNE COMMANDE
    public void deleteOrder(Long id) {

        CustomerOrder order = orderRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Commande introuvable"
                ));

        notificationRepository.deleteByOrderId(id);
        orderRepository.delete(order);
    }

    // CONVERTIR UNE COMMANDE EN DTO
    private OrderDTO convertToDTO(CustomerOrder order) {

        UserDTO userDTO = UserMapper.toDTO(order.getUser());

        OrderDTO dto = new OrderDTO(
                order.getId(),
                userDTO,
                order.getTotalPrice(),
                order.getStatus(),
                order.getOrderDate(),
                order.getDeliveryAddress(),
                order.getOrderType()
        );

        dto.setFavorite(order.isFavorite());

        List<OrderItemDTO> itemDTOs = new ArrayList<>();

        if (order.getItems() != null) {

            for (OrderItem item : order.getItems()) {

                List<ToppingDTO> toppingDTOs = new ArrayList<>();

                if (item.getToppings() != null) {

                    for (OrderItemTopping itemTopping : item.getToppings()) {

                        Topping topping = itemTopping.getTopping();

                        toppingDTOs.add(new ToppingDTO(
                                topping.getId(),
                                topping.getName(),
                                topping.getDescription(),
                                itemTopping.getPriceAtPurchase()
                        ));
                    }
                }

                itemDTOs.add(new OrderItemDTO(
                        item.getPizza().getId(),
                        item.getPizza().getName(),
                        item.getPizza().getImageUrl(),
                        item.getSize().getId(),
                        item.getSize().getName(),
                        item.getDough().getId(),
                        item.getDough().getName(),
                        toppingDTOs,
                        item.getQuantity(),
                        item.getUnitPrice(),
                        item.getSubtotal()
                ));
            }
        }

        dto.setItems(itemDTOs);

        return dto;
    }
}