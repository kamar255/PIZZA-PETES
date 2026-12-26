package com.pizzapetes.service;

import java.util.ArrayList;
import com.pizzapetes.entity.Notification;
import com.pizzapetes.dto.CreateOrderRequest;
import com.pizzapetes.dto.OrderItemRequest;
import com.pizzapetes.entity.Dough;
import com.pizzapetes.entity.Pizza;
import com.pizzapetes.entity.Size;
import com.pizzapetes.dto.OrderDTO;
import com.pizzapetes.entity.CustomerOrder;
import com.pizzapetes.entity.User;
import com.pizzapetes.enums.OrderStatus;
import com.pizzapetes.repository.DoughRepository;
import com.pizzapetes.repository.NotificationRepository;
import com.pizzapetes.repository.OrderRepository;
import com.pizzapetes.repository.PizzaRepository;
import com.pizzapetes.repository.SizeRepository;
import com.pizzapetes.repository.ToppingRepository;
import com.pizzapetes.repository.UserRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

// Tests unitaires : livraison (PP16/PP17) et favoris (PP10)
class OrderServiceTest {

    private OrderRepository orderRepository;
    private NotificationRepository notificationRepository;
    private UserRepository userRepository;
    private PizzaRepository pizzaRepository;
    private SizeRepository sizeRepository;
    private DoughRepository doughRepository;
    private OrderService orderService;

    @BeforeEach
    void setUp() {
        orderRepository = mock(OrderRepository.class);
        notificationRepository = mock(NotificationRepository.class);
        userRepository = mock(UserRepository.class);
        pizzaRepository = mock(PizzaRepository.class);
        sizeRepository = mock(SizeRepository.class);
        doughRepository = mock(DoughRepository.class);

        orderService = new OrderService(
                orderRepository,
                userRepository,
                pizzaRepository,
                sizeRepository,
                doughRepository,
                mock(ToppingRepository.class),
                notificationRepository
        );
    }

    private CustomerOrder order(OrderStatus status, String ownerEmail) {
        User user = new User();
        user.setEmail(ownerEmail);

        CustomerOrder order = new CustomerOrder();
        order.setUser(user);
        order.setStatus(status);
        order.setOrderType("DELIVERY");
        order.setTotalPrice(BigDecimal.TEN);
        order.setOrderDate(LocalDateTime.now());
        return order;
    }

    @Test
    void livreurVoitCommandesPretesEtEnLivraison() {
        when(orderRepository.findByOrderTypeIgnoreCaseAndStatus(
                "DELIVERY", OrderStatus.READY))
                .thenReturn(List.of(order(OrderStatus.READY, "a@a.com")));
        when(orderRepository.findByOrderTypeIgnoreCaseAndStatus(
                "DELIVERY", OrderStatus.OUT_FOR_DELIVERY))
                .thenReturn(List.of(order(OrderStatus.OUT_FOR_DELIVERY, "b@b.com")));

        User driver = new User();
        driver.setEmail("livreur@test.com");
        when(userRepository.findByEmail("livreur@test.com"))
                .thenReturn(Optional.of(driver));

        List<OrderDTO> result =
                orderService.getReadyDeliveryOrders("livreur@test.com");

        assertEquals(2, result.size());
    }

    @Test
    void toggleFavoriteAjouteEtRetire() {
        CustomerOrder o = order(OrderStatus.DELIVERED, "client@test.com");
        when(orderRepository.findById(1L)).thenReturn(Optional.of(o));
        when(orderRepository.save(any(CustomerOrder.class)))
                .thenAnswer(inv -> inv.getArgument(0));

        assertTrue(orderService.toggleFavorite(1L, "client@test.com").isFavorite());
        assertFalse(orderService.toggleFavorite(1L, "client@test.com").isFavorite());
    }

    @Test
    void toggleFavoriteRefuseUneCommandeDunAutreClient() {
        CustomerOrder o = order(OrderStatus.DELIVERED, "client@test.com");
        when(orderRepository.findById(1L)).thenReturn(Optional.of(o));

        assertThrows(ResponseStatusException.class,
                () -> orderService.toggleFavorite(1L, "autre@test.com"));
    }

    @Test
    void completeDeliveryExigeLeStatutEnLivraison() {
        CustomerOrder o = order(OrderStatus.READY, "client@test.com");
        when(orderRepository.findById(1L)).thenReturn(Optional.of(o));

        assertThrows(ResponseStatusException.class,
                () -> orderService.completeDelivery(1L, "livreur@test.com"));
    }

    @Test
    void createOrderCalculeLeTotalCoteServeur() {
        User client = new User();
        client.setEmail("client@test.com");

        Pizza pizza = new Pizza();
        pizza.setPrice(new BigDecimal("10.00"));
        pizza.setAvailable(true);

        Size size = new Size();
        size.setExtraPrice(new BigDecimal("2.00"));
        size.setAvailable(true);

        Dough dough = new Dough();
        dough.setExtraPrice(new BigDecimal("1.00"));
        dough.setAvailable(true);

        when(userRepository.findByEmail("client@test.com"))
                .thenReturn(Optional.of(client));
        when(pizzaRepository.findById(1L)).thenReturn(Optional.of(pizza));
        when(sizeRepository.findById(2L)).thenReturn(Optional.of(size));
        when(doughRepository.findById(3L)).thenReturn(Optional.of(dough));
        when(orderRepository.save(any(CustomerOrder.class)))
                .thenAnswer(inv -> inv.getArgument(0));

        OrderItemRequest item = new OrderItemRequest();
        item.setPizzaId(1L);
        item.setSizeId(2L);
        item.setDoughId(3L);
        item.setQuantity(2);

        CreateOrderRequest request = new CreateOrderRequest();
        request.setOrderType("PICKUP");
        request.setItems(List.of(item));

        OrderDTO result = orderService.createOrder(request, "client@test.com");

        assertEquals(new BigDecimal("26.00"), result.getTotalPrice());
    }

    @Test
    void commandeAEmporterPretePrevientLeClientEtPeutEtreCorrigee() {
        CustomerOrder order = new CustomerOrder();
        order.setUser(new User());
        order.setOrderType("PICKUP");
        order.setStatus(OrderStatus.PREPARING);

        List<String> messages = new ArrayList<>();

        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(CustomerOrder.class)))
                .thenAnswer(inv -> inv.getArgument(0));
        when(notificationRepository.save(any(Notification.class)))
                .thenAnswer(inv -> {
                    Notification notification = inv.getArgument(0);
                    messages.add(notification.getMessage());
                    return notification;
                });

        orderService.updateOrderStatus(1L, OrderStatus.READY);
        assertTrue(messages.stream().anyMatch(m -> m.contains("récupérer")));

        orderService.updateOrderStatus(1L, OrderStatus.PREPARING);
        assertEquals(OrderStatus.PREPARING, order.getStatus());
    }
}