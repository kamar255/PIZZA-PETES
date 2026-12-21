package com.pizzapetes.config;

import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.http.HttpStatus;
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
                .cors(cors -> cors.configurationSource(corsConfigurationSource))
                .csrf(csrf -> csrf.disable())

                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
                )

                .exceptionHandling(e -> e.authenticationEntryPoint(
                        new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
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
                        .requestMatchers("/api/pizzas/**").hasRole("ADMIN")

                        // Tailles
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/sizes/available"
                        ).permitAll()
                        .requestMatchers("/api/sizes/**").hasRole("ADMIN")

                        // Pâtes
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/doughs/available"
                        ).permitAll()
                        .requestMatchers("/api/doughs/**").hasRole("ADMIN")

                        // Garnitures
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/toppings/available"
                        ).permitAll()
                        .requestMatchers("/api/toppings/**").hasRole("ADMIN")

                        // Profil personnel
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/users/profile"
                        ).authenticated()

                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/users/profile"
                        ).authenticated()

                        // Autres utilisateurs : ADMIN
                        .requestMatchers("/api/users/**").hasRole("ADMIN")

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

                        // Consultation des commandes READY : ADMIN et LIVREUR
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/orders/status/READY"
                        ).hasAnyRole("ADMIN", "LIVREUR")

                        // Pizza favorite : CLIENT
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/orders/favorite"
                        ).hasRole("CLIENT")

                        // Historique personnel : CLIENT
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/orders/my-orders"
                        ).hasRole("CLIENT")

                        // Commandes favorites : CLIENT
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/orders/favorites"
                        ).hasRole("CLIENT")

                        // Marquer / retirer une commande favorite : CLIENT
                        .requestMatchers(
                                HttpMethod.PATCH,
                                "/api/orders/*/favorite"
                        ).hasRole("CLIENT")

                        // Détail d'une commande : utilisateur connecté
                        // (le service vérifie que c'est bien sa commande)
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/orders/*"
                        ).authenticated()

                        // Consultation générale des commandes : ADMIN
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/orders",
                                "/api/orders/status/**",
                                "/api/orders/user/**"
                        ).hasRole("ADMIN")

                        // Modification générale du statut : ADMIN
                        .requestMatchers(
                                HttpMethod.PATCH,
                                "/api/orders/*/status"
                        ).hasRole("ADMIN")

                        // Suppression : ADMIN
                        .requestMatchers(
                                HttpMethod.DELETE,
                                "/api/orders/**"
                        ).hasRole("ADMIN")

                        // Création d'une commande
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/orders"
                        ).authenticated()

                        // Notifications : utilisateurs authentifiés
                        .requestMatchers("/api/notifications/**")
                        .hasAnyRole("CLIENT", "ADMIN")

                        // Articles de commande : ADMIN
                        .requestMatchers("/api/order-items/**").hasRole("ADMIN")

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