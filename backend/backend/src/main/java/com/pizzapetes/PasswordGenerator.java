
package com.pizzapetes;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class PasswordGenerator {

    public static void main(String[] args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

        String hash = encoder.encode("Livreur123!");

        System.out.println("HASH BCrypt : " + hash);
    }
}
