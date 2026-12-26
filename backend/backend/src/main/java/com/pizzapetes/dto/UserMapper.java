package com.pizzapetes.dto;

import com.pizzapetes.entity.User;

/** Conversion unique User vers UserDTO (jamais de mot de passe). */
public final class UserMapper {

    private UserMapper() {
    }

    public static UserDTO toDTO(User user) {
        if (user == null) {
            return null;
        }

        String roleName = user.getRole() != null
                ? user.getRole().getName().name()
                : "CLIENT";

        UserDTO dto = new UserDTO(
                user.getId(),
                user.getFirstName(),
                user.getLastName(),
                user.getEmail(),
                user.getPhone(),
                roleName,
                user.isEnabled()
        );
        dto.setAddress(user.getAddress());

        return dto;
    }
}