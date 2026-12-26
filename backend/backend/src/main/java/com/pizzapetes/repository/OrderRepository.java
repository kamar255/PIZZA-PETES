package com.pizzapetes.repository;

import com.pizzapetes.entity.CustomerOrder;
import com.pizzapetes.enums.OrderStatus;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderRepository extends JpaRepository<CustomerOrder, Long> {

    // Récupérer les commandes d'un utilisateur
    @Query("select o from CustomerOrder o where o.user.id = :userId "
            + "order by o.orderDate desc")
    List<CustomerOrder> findByUserId(@Param("userId") Long userId);

    // Récupérer les commandes selon leur statut
    List<CustomerOrder> findByStatus(OrderStatus status);

    // Récupérer toutes les commandes par date décroissante
    List<CustomerOrder> findAllByOrderByOrderDateDesc();

    // Commandes favorites d'un client
    List<CustomerOrder> findByUserIdAndFavoriteTrueOrderByOrderDateDesc(Long userId);

    // PP16.4 - PP16.5
    // Récupérer les commandes de livraison prêtes
    List<CustomerOrder> findByOrderTypeIgnoreCaseAndStatus(
            String orderType,
            OrderStatus status
    );

    // Ce compte a-t-il déjà livré (ou livre-t-il) des commandes ?
    boolean existsByDeliveryPersonId(Long deliveryPersonId);
}