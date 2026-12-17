
package com.pizzapetes.config;

import com.pizzapetes.security.JwtAuthFilter;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfigurationSource;

@Configuration
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;
    private final CorsConfigurationSource corsConfigurationSource;

    public SecurityConfig(
            JwtAuthFilter jwtAuthFilter,
            CorsConfigurationSource corsConfigurationSource) {

        this.jwtAuthFilter = jwtAuthFilter;
        this.corsConfigurationSource = corsConfigurationSource;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration configuration)
            throws Exception {

        return configuration.getAuthenticationManager();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http
                .cors(cors -> cors.configurationSource(
                        corsConfigurationSource
                ))

                .csrf(csrf -> csrf.disable())

                .sessionManagement(session ->
                        session.sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS
                        )
                )

                .authorizeHttpRequests(auth -> auth

                        // Authentification publique
                        .requestMatchers("/api/auth/**").permitAll()

                        // Consultation publique des pizzas
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/pizzas",
                                "/api/pizzas/**"
                        ).permitAll()

                        // Gestion des pizzas : ADMIN
                        .requestMatchers("/api/pizzas/**")
                        .hasRole("ADMIN")

                        // Consultation publique des tailles
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/sizes/available"
                        ).permitAll()

                        // Gestion des tailles : ADMIN
                        .requestMatchers("/api/sizes/**")
                        .hasRole("ADMIN")

                        // Consultation publique des pâtes
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/doughs/available"
                        ).permitAll()

                        // Gestion des pâtes : ADMIN
                        .requestMatchers("/api/doughs/**")
                        .hasRole("ADMIN")

                        // Consultation publique des garnitures
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/toppings/available"
                        ).permitAll()

                        // Gestion des garnitures : ADMIN
                        .requestMatchers("/api/toppings/**")
                        .hasRole("ADMIN")

                        // Consultation du profil personnel
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/users/profile"
                        ).authenticated()

                        // Modification du profil personnel
                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/users/profile"
                        ).authenticated()

                        // Gestion des autres utilisateurs : ADMIN
                        .requestMatchers("/api/users/**")
                        .hasRole("ADMIN")

                                // Commandes prêtes pour livraison
                                .requestMatchers(
                                        HttpMethod.GET,
                                        "/api/orders/delivery/ready"
                                ).hasAnyRole("ADMIN", "LIVREUR")

                              // Commencer une livraison
                                .requestMatchers(
                                        HttpMethod.PATCH,
                                        "/api/orders/*/start-delivery"
                                ).hasAnyRole("ADMIN", "LIVREUR")

                                // Terminer une livraison
                                .requestMatchers(
                                        HttpMethod.PATCH,
                                        "/api/orders/*/complete-delivery"
                                ).hasAnyRole("ADMIN", "LIVREUR")

                              // Consultation des commandes READY
                                .requestMatchers(
                                        HttpMethod.GET,
                                        "/api/orders/status/READY"
                                ).hasAnyRole("ADMIN", "LIVREUR")

                               // Consultation générale des commandes : ADMIN
                                .requestMatchers(
                                        HttpMethod.GET,
                                        "/api/orders",
                                        "/api/orders/status/*",
                                        "/api/orders/user/*",
                                        "/api/orders/*"
                                ).hasRole("ADMIN")

                              // Modification générale du statut : ADMIN
                                .requestMatchers(
                                        HttpMethod.PATCH,
                                        "/api/orders/*/status"
                                ).hasRole("ADMIN")

                        // Suppression des commandes : ADMIN
                        .requestMatchers(
                                HttpMethod.DELETE,
                                "/api/orders/**"
                        ).hasRole("ADMIN")

                        // Création d'une commande : utilisateur connecté
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/orders"
                        ).authenticated()

                        // Notifications : utilisateurs authentifiés
                        .requestMatchers("/api/notifications/**")
                        .hasAnyRole("CLIENT", "ADMIN")

                        // Autres routes : authentification obligatoire
                        .anyRequest().authenticated()
                )

                .addFilterBefore(
                        jwtAuthFilter,
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }
}
