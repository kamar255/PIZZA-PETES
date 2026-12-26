package com.pizzapetes.config;

import com.pizzapetes.entity.Role;
import com.pizzapetes.entity.User;
import com.pizzapetes.entity.Pizza;
import com.pizzapetes.entity.Size;
import com.pizzapetes.entity.Dough;
import com.pizzapetes.entity.Topping;

import com.pizzapetes.enums.RoleName;

import com.pizzapetes.repository.RoleRepository;
import com.pizzapetes.repository.UserRepository;
import com.pizzapetes.repository.PizzaRepository;
import com.pizzapetes.repository.SizeRepository;
import com.pizzapetes.repository.DoughRepository;
import com.pizzapetes.repository.ToppingRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.math.BigDecimal;
import java.util.List;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner initRoles(
            RoleRepository roleRepository,
            UserRepository userRepository,
            PizzaRepository pizzaRepository,
            SizeRepository sizeRepository,
            DoughRepository doughRepository,
            ToppingRepository toppingRepository,
            PasswordEncoder passwordEncoder,
            @Value("${livreur.password}") String livreurPassword,
            @Value("${admin.password}") String adminPassword) {

        return args -> {

            for (RoleName name : RoleName.values()) {
                if (!roleRepository.existsByName(name)) {
                    roleRepository.save(new Role(name));
                }
            }

            if (!userRepository.existsByEmail("kamar@gmail.com")) {

                User admin = new User();
                admin.setFirstName("Kamar");
                admin.setLastName("Admin");
                admin.setEmail("kamar@gmail.com");
                admin.setPhone("20000001");
                admin.setPassword(passwordEncoder.encode(adminPassword));

                admin.setRole(
                        roleRepository.findByName(RoleName.ADMIN)
                                .orElseThrow()
                );

                userRepository.save(admin);
            }

            if (!userRepository.existsByEmail("livreur@pizzapetes.com")) {

                User livreur = new User();
                livreur.setFirstName("Livreur");
                livreur.setLastName("Pizza Pete's");
                livreur.setEmail("livreur@pizzapetes.com");
                livreur.setPhone("20000000");
                livreur.setPassword(passwordEncoder.encode(livreurPassword));

                livreur.setRole(
                        roleRepository.findByName(RoleName.LIVREUR)
                                .orElseThrow()
                );

                userRepository.save(livreur);
            }

            seedPizzas(pizzaRepository);
            seedSizes(sizeRepository);
            seedDoughs(doughRepository);
            seedToppings(toppingRepository);
        };
    }

    private void seedPizzas(PizzaRepository pizzaRepository) {

        List<Pizza> pizzas = List.of(

                createPizza("Margherita",
                        "Sauce tomate, mozzarella et basilic frais.",
                        "Sauce tomate, Mozzarella, Basilic",
                        "Classiques", 14,
                        "/images/pizzas/Margherita.jpg"),

                createPizza("Regina",
                        "Sauce tomate, mozzarella, jambon et champignons.",
                        "Sauce tomate, Mozzarella, Jambon, Champignons",
                        "Classiques", 17,
                        "/images/pizzas/Regina.jpg"),

                createPizza("4 Saisons",
                        "Jambon, champignons, artichauts et olives sur base tomate.",
                        "Sauce tomate, Mozzarella, Jambon, Champignons, Artichauts, Olives",
                        "Classiques", 19,
                        "/images/pizzas/4 Saisons.jpg"),

                createPizza("Pepperoni",
                        "Sauce tomate, mozzarella et tranches de pepperoni.",
                        "Sauce tomate, Mozzarella, Pepperoni",
                        "Classiques", 18,
                        "/images/pizzas/Pepperoni.jpg"),

                createPizza("Chicken BBQ",
                        "Poulet grillé, sauce barbecue et mozzarella.",
                        "Poulet, Sauce barbecue, Mozzarella, Oignons",
                        "Poulet", 19,
                        "/images/pizzas/Chicken BBQ.jpg"),

                createPizza("Chicken Mushroom",
                        "Poulet, champignons frais et crème légère.",
                        "Poulet, Champignons, Crème, Mozzarella",
                        "Poulet", 18,
                        "/images/pizzas/Chicken Mushroom.jpg"),

                createPizza("Chicken Spicy",
                        "Poulet épicé, poivrons et mozzarella.",
                        "Poulet épicé, Poivrons, Mozzarella",
                        "Poulet", 18,
                        "/images/pizzas/Chicken Spicy.jpg"),

                createPizza("Chicken Curry",
                        "Poulet au curry, oignons et mozzarella.",
                        "Poulet, Curry, Oignons, Mozzarella",
                        "Poulet", 18,
                        "/images/pizzas/Chicken Curry.jpg"),

                createPizza("4 Fromages",
                        "Mozzarella, emmental, chèvre et bleu.",
                        "Mozzarella, Emmental, Chèvre, Bleu",
                        "Fromage", 22,
                        "/images/pizzas/4 Fromages.jpg"),

                createPizza("Cheese Lovers",
                        "Un mélange généreux de fromages fondants.",
                        "Mozzarella, Cheddar, Emmental, Parmesan",
                        "Fromage", 22,
                        "/images/pizzas/Cheese Lovers.jpg"),

                createPizza("Chèvre Miel",
                        "Fromage de chèvre, miel et noix.",
                        "Chèvre, Miel, Noix, Mozzarella",
                        "Fromage", 21,
                        "/images/pizzas/Chèvre Miel.jpg"),

                createPizza("Forestière",
                        "Champignons de saison, crème et mozzarella.",
                        "Champignons, Crème, Mozzarella, Persil",
                        "Végétariennes", 17,
                        "/images/pizzas/Forestière.jpg"),

                createPizza("Meat Lovers",
                        "Viande hachée, merguez, pepperoni et jambon.",
                        "Viande hachée, Merguez, Pepperoni, Jambon",
                        "Viande", 23,
                        "/images/pizzas/Meat Lovers.jpg"),

                createPizza("Merguez",
                        "Merguez grillée, poivrons et mozzarella.",
                        "Merguez, Poivrons, Mozzarella",
                        "Viande", 19,
                        "/images/pizzas/Merguez.jpg"),

                createPizza("Bolognaise",
                        "Sauce bolognaise maison, oignons et mozzarella.",
                        "Sauce bolognaise, Oignons, Mozzarella",
                        "Viande", 18,
                        "/images/pizzas/Bolognaise.jpg"),

                createPizza("Texas",
                        "Bœuf, sauce barbecue, oignons et mozzarella.",
                        "Bœuf, Sauce barbecue, Oignons, Mozzarella",
                        "Viande", 22,
                        "/images/pizzas/Texas.jpg"),

                createPizza("Végétarienne",
                        "Poivrons, champignons, oignons, olives et tomates.",
                        "Poivrons, Champignons, Oignons, Olives, Tomates",
                        "Végétariennes", 16,
                        "/images/pizzas/Végétarienne.jpg"),

                createPizza("Méditerranéenne",
                        "Légumes grillés, olives, feta et herbes.",
                        "Légumes grillés, Olives, Feta, Herbes",
                        "Végétariennes", 18,
                        "/images/pizzas/Méditerranéenne.jpg"),

                createPizza("Tunisienne",
                        "Thon, olives, câpres, œuf et harissa.",
                        "Thon, Olives, Câpres, Œuf, Harissa",
                        "Spéciales", 19,
                        "/images/pizzas/Tunisienne.jpg"),

                createPizza("Seafood",
                        "Fruits de mer, ail et mozzarella.",
                        "Fruits de mer, Ail, Mozzarella",
                        "Poisson", 25,
                        "/images/pizzas/Seafood.jpg"),

                createPizza("Burrata",
                        "Burrata crémeuse, tomates cerises et roquette.",
                        "Burrata, Tomates cerises, Roquette",
                        "Spéciales", 25,
                        "/images/pizzas/Burrata.jpg"),

                createPizza("Saumon",
                        "Saumon fumé, crème fraîche et citron.",
                        "Saumon fumé, Crème fraîche, Citron, Mozzarella",
                        "Poisson", 25,
                        "/images/pizzas/Saumon.jpg")
        );

        int added = 0;
        int updated = 0;

        for (Pizza pizza : pizzas) {

            Pizza existingPizza = pizzaRepository
                    .findByName(pizza.getName())
                    .orElse(null);

            if (existingPizza == null) {
                pizzaRepository.save(pizza);
                added++;
            } else {
                existingPizza.setDescription(pizza.getDescription());
                existingPizza.setToppings(pizza.getToppings());
                existingPizza.setCategory(pizza.getCategory());
                existingPizza.setPrice(pizza.getPrice());
                existingPizza.setImageUrl(pizza.getImageUrl());
                existingPizza.setAvailable(true);

                pizzaRepository.save(existingPizza);
                updated++;
            }
        }

        System.out.println("====================================");
        System.out.println("PIZZAS ORIGINALES : " + pizzas.size());
        System.out.println("PIZZAS AJOUTEES : " + added);
        System.out.println("PIZZAS MISES A JOUR : " + updated);
        System.out.println("TOTAL EN BASE : " + pizzaRepository.count());
        System.out.println("====================================");
    }

    private Pizza createPizza(
            String name,
            String description,
            String toppings,
            String category,
            double price,
            String imageUrl) {

        Pizza pizza = new Pizza();

        pizza.setName(name);
        pizza.setDescription(description);
        pizza.setToppings(toppings);
        pizza.setCategory(category);
        pizza.setPrice(BigDecimal.valueOf(price));
        pizza.setImageUrl(imageUrl);
        pizza.setAvailable(true);

        return pizza;
    }

    private void seedSizes(SizeRepository repository) {

        List<Size> items = List.of(
                new Size("Petite", "Format individuel", BigDecimal.ZERO),
                new Size("Moyenne", "Format classique", BigDecimal.valueOf(3)),
                new Size("Grande", "Format familial", BigDecimal.valueOf(6))
        );

        for (Size item : items) {

            Size existing = repository
                    .findByNameIgnoreCase(item.getName())
                    .orElse(null);

            if (existing == null) {
                repository.save(item);
            } else {
                existing.setDescription(item.getDescription());
                existing.setExtraPrice(item.getExtraPrice());
                repository.save(existing);
            }
        }

        System.out.println("Tailles disponibles : " + repository.count());
    }

    private void seedDoughs(DoughRepository repository) {

        List<Dough> items = List.of(
                new Dough("Classique", "Pâte traditionnelle", BigDecimal.ZERO),
                new Dough("Fine", "Pâte fine et croustillante", new BigDecimal("0.500")),
                new Dough("Épaisse", "Pâte généreuse et moelleuse", new BigDecimal("1.500")),
                new Dough("Complète", "Pâte à la farine complète", new BigDecimal("1.500"))
        );

        for (Dough item : items) {

            Dough existing = repository
                    .findByNameIgnoreCase(item.getName())
                    .orElse(null);

            if (existing == null) {
                repository.save(item);
            } else {
                existing.setDescription(item.getDescription());
                existing.setExtraPrice(item.getExtraPrice());
                repository.save(existing);
            }
        }

        System.out.println("Types de pâte disponibles : " + repository.count());
    }

    private void seedToppings(ToppingRepository repository) {

        List<Topping> items = List.of(
                new Topping("Mozzarella", "Fromage mozzarella", BigDecimal.valueOf(3)),
                new Topping("Jambon", "Jambon", new BigDecimal("2.500")),
                new Topping("Champignons", "Champignons frais", BigDecimal.valueOf(2)),
                new Topping("Pepperoni", "Tranches de pepperoni", BigDecimal.valueOf(3)),
                new Topping("Poulet", "Poulet grillé", BigDecimal.valueOf(3)),
                new Topping("Merguez", "Merguez grillée", BigDecimal.valueOf(3)),
                new Topping("Thon", "Thon", BigDecimal.valueOf(3)),
                new Topping("Olives", "Olives", new BigDecimal("1.500")),
                new Topping("Poivrons", "Poivrons frais", new BigDecimal("1.500")),
                new Topping("Oignons", "Oignons", BigDecimal.ONE),
                new Topping("Chèvre", "Fromage de chèvre", BigDecimal.valueOf(3)),
                new Topping("Parmesan", "Parmesan râpé", BigDecimal.valueOf(3)),
                new Topping("Cheddar", "Fromage cheddar", new BigDecimal("2.500")),
                new Topping("Feta", "Fromage feta", new BigDecimal("2.500")),
                new Topping("Saumon fumé", "Saumon fumé", BigDecimal.valueOf(5)),
                new Topping("Fruits de mer", "Mélange de fruits de mer", BigDecimal.valueOf(5)),
                new Topping("Burrata", "Burrata crémeuse", BigDecimal.valueOf(5)),
                new Topping("Roquette", "Roquette fraîche", new BigDecimal("1.500")),
                new Topping("Maïs", "Maïs doux", new BigDecimal("1.500")),
                new Topping("Œuf", "Œuf", new BigDecimal("1.500"))
        );

        for (Topping item : items) {

            Topping existing = repository
                    .findByNameIgnoreCase(item.getName())
                    .orElse(null);

            if (existing == null) {
                repository.save(item);
            } else {
                existing.setDescription(item.getDescription());
                existing.setPrice(item.getPrice());
                existing.setAvailable(true);
                repository.save(existing);
            }
        }

        System.out.println("Garnitures disponibles : " + repository.count());
    }
}
