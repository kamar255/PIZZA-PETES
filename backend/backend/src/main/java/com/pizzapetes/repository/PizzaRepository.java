package com.pizzapetes.repository;

import com.pizzapetes.entity.Pizza;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PizzaRepository extends JpaRepository<Pizza, Long> {

    Optional<Pizza> findByName(String name);

    boolean existsByNameIgnoreCase(String name);

    List<Pizza> findByAvailableTrue();
}