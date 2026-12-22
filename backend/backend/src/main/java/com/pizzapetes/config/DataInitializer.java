package com.pizzapetes.config;
import com.pizzapetes.entity.Role;
import com.pizzapetes.entity.User;
import com.pizzapetes.enums.RoleName;
import com.pizzapetes.repository.RoleRepository;
import com.pizzapetes.repository.UserRepository;

import org.springframework.beans.factory.annotation.Value;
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
            PasswordEncoder passwordEncoder,
            @Value("${livreur.password}") String livreurPassword,
            @Value("${admin.password}") String adminPassword) {
        return args -> {

            // 1. Créer les rôles s'ils n'existent pas
            for (RoleName name : RoleName.values()) {
                if (!roleRepository.existsByName(name)) {
                    roleRepository.save(new Role(name));
                }
            }

            // 2. Compte administrateur
            if (!userRepository.existsByEmail("kamar@gmail.com")) {
                User admin = new User();
                admin.setFirstName("Kamar");
                admin.setLastName("Admin");
                admin.setEmail("kamar@gmail.com");
                admin.setPhone("20000001");
                admin.setPassword(passwordEncoder.encode(adminPassword));
                admin.setRole(roleRepository.findByName(RoleName.ADMIN).orElseThrow());
                userRepository.save(admin);
            }

            // 3. Compte livreur
            if (!userRepository.existsByEmail("livreur@pizzapetes.com")) {
                User livreur = new User();
                livreur.setFirstName("Livreur");
                livreur.setLastName("Pizza Pete's");
                livreur.setEmail("livreur@pizzapetes.com");
                livreur.setPhone("20000000");
                livreur.setPassword(passwordEncoder.encode(livreurPassword));
                livreur.setRole(roleRepository.findByName(RoleName.LIVREUR).orElseThrow());
                userRepository.save(livreur);
            }
        };
    }
}