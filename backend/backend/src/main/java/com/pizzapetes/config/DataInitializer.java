package com.pizzapetes.config;

import com.pizzapetes.entity.Role;
import com.pizzapetes.entity.User;
import com.pizzapetes.enums.RoleName;
import com.pizzapetes.repository.RoleRepository;
import com.pizzapetes.repository.UserRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner initRoles(
            RoleRepository roleRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {
        return args -> {

            if (!roleRepository.existsByName(RoleName.CLIENT)) {
                Role clientRole = new Role();
                clientRole.setName(RoleName.CLIENT);
                roleRepository.save(clientRole);
            }

            if (!roleRepository.existsByName(RoleName.ADMIN)) {
                Role adminRole = new Role();
                adminRole.setName(RoleName.ADMIN);
                roleRepository.save(adminRole);
            }

            if (!roleRepository.existsByName(RoleName.LIVREUR)) {
                Role livreurRole = new Role();
                livreurRole.setName(RoleName.LIVREUR);
                roleRepository.save(livreurRole);
            }

            // Compte livreur de test
            // Email : livreur@pizzapetes.com | Mot de passe : Livreur123!
            if (!userRepository.existsByEmail("livreur@pizzapetes.com")) {
                Role livreurRole = roleRepository
                        .findByName(RoleName.LIVREUR)
                        .orElseThrow();

                User livreur = new User();
                livreur.setFirstName("Livreur");
                livreur.setLastName("Pizza Pete's");
                livreur.setEmail("livreur@pizzapetes.com");
                livreur.setPhone("20000000");
                livreur.setPassword(passwordEncoder.encode("Livreur123!"));
                livreur.setRole(livreurRole);
                userRepository.save(livreur);
            }

        };
    }
}