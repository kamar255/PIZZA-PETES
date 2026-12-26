package com.pizzapetes.security;

import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;

import java.util.List;

/** Utilisateur Spring Security avec la version de ses jetons. */
public class AppUserDetails extends User {

    private final int tokenVersion;

    public AppUserDetails(String email, String password, boolean enabled,
                          String authority, int tokenVersion) {
        super(email, password, enabled, true, true, true,
                List.of(new SimpleGrantedAuthority(authority)));
        this.tokenVersion = tokenVersion;
    }

    public int getTokenVersion() {
        return tokenVersion;
    }
}