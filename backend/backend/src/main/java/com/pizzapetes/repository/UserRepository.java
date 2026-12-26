package com.pizzapetes.repository;

import com.pizzapetes.entity.User;
import com.pizzapetes.enums.RoleName;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.List;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    Optional<User> findByResetToken(String resetToken);
    // Récupérer tous les administrateurs
    List<User> findByRole_Name(RoleName roleName);

    Optional<User> findFirstByEmailIgnoreCaseOrderByIdAsc(String email);

    boolean existsByEmailIgnoreCase(String email);

    // Recherche exacte, puis sans tenir compte de la casse (anciens comptes)
    default Optional<User> findByLogin(String email) {
        String value = email == null ? "" : email.trim();
        return findByEmail(value)
                .or(() -> findFirstByEmailIgnoreCaseOrderByIdAsc(value));
    }
}