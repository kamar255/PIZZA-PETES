package com.pizzapetes.service;

import java.math.BigDecimal;
import com.pizzapetes.exception.ResourceNotFoundException;
import com.pizzapetes.exception.BusinessException;
import com.pizzapetes.entity.Pizza;
import com.pizzapetes.repository.PizzaRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PizzaService {

    private final PizzaRepository pizzaRepository;

    public PizzaService(PizzaRepository pizzaRepository) {
        this.pizzaRepository = pizzaRepository;
    }

    public List<Pizza> getAllPizzas() {
        return pizzaRepository.findAll();
    }

    public List<Pizza> getAvailablePizzas() {
        return pizzaRepository.findByAvailableTrue();
    }

    public Pizza getPizzaById(Long id) {
        return pizzaRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Pizza introuvable : " + id));
    }

    public Pizza createPizza(Pizza pizza) {
        validatePrice(pizza.getPrice());
        if (pizzaRepository.existsByNameIgnoreCase(pizza.getName())) {
            throw new BusinessException(
                    "Cette pizza existe déjà : " + pizza.getName());
        }

        return pizzaRepository.save(pizza);
    }

    public Pizza updatePizza(Long id, Pizza pizzaDetails) {
        validatePrice(pizzaDetails.getPrice());
        Pizza pizza = getPizzaById(id);

        pizza.setName(pizzaDetails.getName());
        pizza.setDescription(pizzaDetails.getDescription());
        pizza.setPrice(pizzaDetails.getPrice());
        pizza.setImageUrl(pizzaDetails.getImageUrl());
        pizza.setCategory(pizzaDetails.getCategory());
        if (pizzaDetails.getToppings() != null) {
            pizza.setToppings(pizzaDetails.getToppings());
        }
        pizza.setAvailable(pizzaDetails.isAvailable());

        return pizzaRepository.save(pizza);
    }

    public void deletePizza(Long id) {
        Pizza pizza = getPizzaById(id);
        pizzaRepository.delete(pizza);
    }

    // Le serveur ne fait pas confiance au contrôle du formulaire
    private void validatePrice(BigDecimal price) {
        if (price == null || price.signum() <= 0) {
            throw new BusinessException("Le prix de la pizza doit être supérieur à zéro.");
        }
    }
}