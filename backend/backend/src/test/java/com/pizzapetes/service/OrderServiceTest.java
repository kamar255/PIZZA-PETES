package com.pizzapetes.service;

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
    private OrderService orderService;

    @BeforeEach
    void setUp() {
        orderRepository = mock(OrderRepository.class);

        orderService = new OrderService(
                orderRepository,
                mock(UserRepository.class),
                mock(PizzaRepository.class),
                mock(SizeRepository.class),
                mock(DoughRepository.class),
                mock(ToppingRepository.class),
                mock(NotificationRepository.class)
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

        List<OrderDTO> result = orderService.getReadyDeliveryOrders();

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
                () -> orderService.completeDelivery(1L));
    }
}
