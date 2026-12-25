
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

            // 1. CREER LES ROLES
            for (RoleName name : RoleName.values()) {
                if (!roleRepository.existsByName(name)) {
                    roleRepository.save(new Role(name));
                }
            }

            // 2. CREER LE COMPTE ADMINISTRATEUR
            if (!userRepository.existsByEmail("kamar@gmail.com")) {

                User admin = new User();

                admin.setFirstName("Kamar");
                admin.setLastName("Admin");
                admin.setEmail("kamar@gmail.com");
                admin.setPhone("20000001");
                admin.setPassword(
                        passwordEncoder.encode(adminPassword)
                );

                admin.setRole(
                        roleRepository.findByName(RoleName.ADMIN)
                                .orElseThrow()
                );

                userRepository.save(admin);
            }

            // 3. CREER LE COMPTE LIVREUR
            if (!userRepository.existsByEmail(
                    "livreur@pizzapetes.com")) {

                User livreur = new User();

                livreur.setFirstName("Livreur");
                livreur.setLastName("Pizza Pete's");
                livreur.setEmail("livreur@pizzapetes.com");
                livreur.setPhone("20000000");
                livreur.setPassword(
                        passwordEncoder.encode(livreurPassword)
                );

                livreur.setRole(
                        roleRepository.findByName(RoleName.LIVREUR)
                                .orElseThrow()
                );

                userRepository.save(livreur);
            }

            // 4. INITIALISER LES PIZZAS
            seedPizzas(pizzaRepository);

            // 5. INITIALISER LES TAILLES
            seedSizes(sizeRepository);

            // 6. INITIALISER LES PATES
            seedDoughs(doughRepository);

            // 7. INITIALISER LES GARNITURES
            seedToppings(toppingRepository);
        };
    }

    // ==========================================
    // INITIALISATION DES 22 PIZZAS
    // ==========================================

    private void seedPizzas(PizzaRepository pizzaRepository) {

        List<Pizza> pizzas = List.of(

                // PIZZAS CLASSIQUES

                createPizza("Margherita",
                        "Sauce tomate, mozzarella et basilic frais.",
                        "Sauce tomate, Mozzarella, Basilic",
                        "Classiques", 18,
                        "/images/pizzas/Margherita.jpg"),

                createPizza("Regina",
                        "Sauce tomate, mozzarella, jambon et champignons.",
                        "Sauce tomate, Mozzarella, Jambon, Champignons",
                        "Classiques", 22,
                        "/images/pizzas/Regina.jpg"),

                createPizza("4 Saisons",
                        "Jambon, champignons, artichauts et olives sur base tomate.",
                        "Sauce tomate, Mozzarella, Jambon, Champignons, Artichauts, Olives",
                        "Classiques", 25,
                        "/images/pizzas/4 Saisons.jpg"),

                createPizza("Pepperoni",
                        "Sauce tomate, mozzarella et tranches de pepperoni.",
                        "Sauce tomate, Mozzarella, Pepperoni",
                        "Classiques", 23,
                        "/images/pizzas/Pepperoni.jpg"),

                // PIZZAS AU POULET

                createPizza("Chicken BBQ",
                        "Poulet grillé, sauce barbecue et mozzarella.",
                        "Poulet, Sauce barbecue, Mozzarella, Oignons",
                        "Poulet", 25,
                        "/images/pizzas/Chicken BBQ.jpg"),

                createPizza("Chicken Mushroom",
                        "Poulet, champignons frais et crème légère.",
                        "Poulet, Champignons, Crème, Mozzarella",
                        "Poulet", 24,
                        "/images/pizzas/Chicken Mushroom.jpg"),

                createPizza("Chicken Spicy",
                        "Poulet épicé, poivrons et mozzarella.",
                        "Poulet épicé, Poivrons, Mozzarella",
                        "Poulet", 24,
                        "/images/pizzas/Chicken Spicy.jpg"),

                createPizza("Chicken Curry",
                        "Poulet au curry, oignons et mozzarella.",
                        "Poulet, Curry, Oignons, Mozzarella",
                        "Poulet", 24,
                        "/images/pizzas/Chicken Curry.jpg"),

                // PIZZAS AU FROMAGE

                createPizza("4 Fromages",
                        "Mozzarella, emmental, chèvre et bleu.",
                        "Mozzarella, Emmental, Chèvre, Bleu",
                        "Fromage", 26,
                        "/images/pizzas/4 Fromages.jpg"),

                createPizza("Cheese Lovers",
                        "Un mélange généreux de fromages fondants.",
                        "Mozzarella, Cheddar, Emmental, Parmesan",
                        "Fromage", 27,
                        "/images/pizzas/Cheese Lovers.jpg"),

                createPizza("Chèvre Miel",
                        "Fromage de chèvre, miel et noix.",
                        "Chèvre, Miel, Noix, Mozzarella",
                        "Fromage", 26,
                        "/images/pizzas/Chèvre Miel.jpg"),

                // AUTRES PIZZAS

                createPizza("Forestière",
                        "Champignons de saison, crème et mozzarella.",
                        "Champignons, Crème, Mozzarella, Persil",
                        "Végétariennes", 24,
                        "/images/pizzas/Forestière.jpg"),

                createPizza("Meat Lovers",
                        "Viande hachée, merguez, pepperoni et jambon.",
                        "Viande hachée, Merguez, Pepperoni, Jambon",
                        "Viande", 29,
                        "/images/pizzas/Meat Lovers.jpg"),

                createPizza("Merguez",
                        "Merguez grillée, poivrons et mozzarella.",
                        "Merguez, Poivrons, Mozzarella",
                        "Viande", 25,
                        "/images/pizzas/Merguez.jpg"),

                createPizza("Bolognaise",
                        "Sauce bolognaise maison, oignons et mozzarella.",
                        "Sauce bolognaise, Oignons, Mozzarella",
                        "Viande", 24,
                        "/images/pizzas/Bolognaise.jpg"),

                createPizza("Texas",
                        "Bœuf, sauce barbecue, oignons et mozzarella.",
                        "Bœuf, Sauce barbecue, Oignons, Mozzarella",
                        "Viande", 28,
                        "/images/pizzas/Texas.jpg"),

                createPizza("Végétarienne",
                        "Poivrons, champignons, oignons, olives et tomates.",
                        "Poivrons, Champignons, Oignons, Olives, Tomates",
                        "Végétariennes", 21,
                        "/images/pizzas/Végétarienne.jpg"),

                createPizza("Méditerranéenne",
                        "Légumes grillés, olives, feta et herbes.",
                        "Légumes grillés, Olives, Feta, Herbes",
                        "Végétariennes", 23,
                        "/images/pizzas/Méditerranéenne.jpg"),

                createPizza("Tunisienne",
                        "Thon, olives, câpres, œuf et harissa.",
                        "Thon, Olives, Câpres, Œuf, Harissa",
                        "Spéciales", 25,
                        "/images/pizzas/Tunisienne.jpg"),

                createPizza("Seafood",
                        "Fruits de mer, ail et mozzarella.",
                        "Fruits de mer, Ail, Mozzarella",
                        "Poisson", 29,
                        "/images/pizzas/Seafood.jpg"),

                createPizza("Burrata",
                        "Burrata crémeuse, tomates cerises et roquette.",
                        "Burrata, Tomates cerises, Roquette",
                        "Spéciales", 30,
                        "/images/pizzas/Burrata.jpg"),

                createPizza("Saumon",
                        "Saumon fumé, crème fraîche et citron.",
                        "Saumon fumé, Crème fraîche, Citron, Mozzarella",
                        "Poisson", 30,
                        "/images/pizzas/Saumon.jpg")
        );

        int added = 0;
        int updated = 0;

        // AJOUTER OU METTRE A JOUR LES PIZZAS
        for (Pizza pizza : pizzas) {

            Pizza existingPizza = pizzaRepository
                    .findByName(pizza.getName())
                    .orElse(null);

            if (existingPizza == null) {

                pizzaRepository.save(pizza);
                added++;

            } else {

                // Mettre a jour uniquement l'image
                existingPizza.setImageUrl(pizza.getImageUrl());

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

    // ==========================================
    // CREATION D'UNE PIZZA
    // ==========================================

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

    // ==========================================
    // INITIALISATION DES TAILLES
    // ==========================================

    private void seedSizes(SizeRepository repository) {

        List<Size> items = List.of(
                new Size("Petite", "Format individuel", BigDecimal.ZERO),
                new Size("Moyenne", "Format classique", BigDecimal.valueOf(5)),
                new Size("Grande", "Format familial", BigDecimal.valueOf(10))
        );

        for (Size item : items) {
            if (!repository.existsByNameIgnoreCase(item.getName())) {
                repository.save(item);
            }
        }

        System.out.println("Tailles disponibles : " + repository.count());
    }

    // ==========================================
    // INITIALISATION DES TYPES DE PATE
    // ==========================================

    private void seedDoughs(DoughRepository repository) {

        List<Dough> items = List.of(
                new Dough("Classique", "Pâte traditionnelle", BigDecimal.ZERO),
                new Dough("Fine", "Pâte fine et croustillante", BigDecimal.ONE),
                new Dough("Épaisse", "Pâte généreuse et moelleuse", BigDecimal.valueOf(2)),
                new Dough("Complète", "Pâte à la farine complète", BigDecimal.valueOf(2))
        );

        for (Dough item : items) {
            if (!repository.existsByNameIgnoreCase(item.getName())) {
                repository.save(item);
            }
        }

        System.out.println("Types de pâte disponibles : " + repository.count());
    }

    // ==========================================
    // INITIALISATION DES GARNITURES
    // ==========================================

    private void seedToppings(ToppingRepository repository) {

        List<Topping> items = List.of(
                new Topping("Mozzarella", "Fromage mozzarella", BigDecimal.valueOf(3)),
                new Topping("Jambon", "Jambon", BigDecimal.valueOf(3)),
                new Topping("Champignons", "Champignons frais", BigDecimal.valueOf(2)),
                new Topping("Pepperoni", "Tranches de pepperoni", BigDecimal.valueOf(3)),
                new Topping("Poulet", "Poulet grillé", BigDecimal.valueOf(4)),
                new Topping("Merguez", "Merguez grillée", BigDecimal.valueOf(4)),
                new Topping("Thon", "Thon", BigDecimal.valueOf(4)),
                new Topping("Olives", "Olives", BigDecimal.valueOf(2)),
                new Topping("Poivrons", "Poivrons frais", BigDecimal.valueOf(2)),
                new Topping("Oignons", "Oignons", BigDecimal.valueOf(1.5)),
                new Topping("Chèvre", "Fromage de chèvre", BigDecimal.valueOf(3)),
                new Topping("Parmesan", "Parmesan râpé", BigDecimal.valueOf(3)),
                new Topping("Cheddar", "Fromage cheddar", BigDecimal.valueOf(3)),
                new Topping("Feta", "Fromage feta", BigDecimal.valueOf(3)),
                new Topping("Saumon fumé", "Saumon fumé", BigDecimal.valueOf(6)),
                new Topping("Fruits de mer", "Mélange de fruits de mer", BigDecimal.valueOf(6)),
                new Topping("Burrata", "Burrata crémeuse", BigDecimal.valueOf(6)),
                new Topping("Roquette", "Roquette fraîche", BigDecimal.valueOf(2)),
                new Topping("Maïs", "Maïs doux", BigDecimal.valueOf(1.5)),
                new Topping("Œuf", "Œuf", BigDecimal.valueOf(2))
        );

        for (Topping item : items) {
            if (!repository.existsByNameIgnoreCase(item.getName())) {
                repository.save(item);
            }
        }

        System.out.println("Garnitures disponibles : " + repository.count());
    }
}
