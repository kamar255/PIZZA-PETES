package com.pizzapetes.service;

import com.pizzapetes.dto.UserMapper;
import com.pizzapetes.exception.BusinessException;
import com.pizzapetes.util.EmailUtils;
import org.springframework.beans.factory.annotation.Value;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import com.pizzapetes.dto.AuthResponse;
import com.pizzapetes.dto.LoginRequest;
import com.pizzapetes.dto.RegisterRequest;
import com.pizzapetes.dto.UserDTO;
import com.pizzapetes.entity.Role;
import com.pizzapetes.entity.User;
import com.pizzapetes.enums.RoleName;
import com.pizzapetes.repository.RoleRepository;
import com.pizzapetes.repository.UserRepository;
import com.pizzapetes.security.JwtService;

import com.pizzapetes.dto.ForgotPasswordRequest;
import com.pizzapetes.dto.ResetPasswordRequest;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Pattern;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    @Value("${app.frontend.url:http://localhost:5173}")
    private String frontendUrl;

    public AuthService(
            UserRepository userRepository,
            RoleRepository roleRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    // Numéro tunisien : 8 chiffres (commençant par 2, 3, 4, 5, 7 ou 9), +216 facultatif
    private static final Pattern PHONE_PATTERN =
            Pattern.compile("^(\\+216|00216)?[2-579]\\d{7}$");

    // Valider la sécurité du mot de passe (PP1.3)
    private void validatePassword(String password) {
        if (password == null || password.length() < 8
                || !password.matches(".*[A-Za-z].*")
                || !password.matches(".*\\d.*")) {
            throw new BusinessException(
                    "Le mot de passe doit contenir au moins 8 caractères, "
                            + "dont une lettre et un chiffre.");
        }
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }

    // Valider les champs obligatoires, l'email et le mot de passe (PP1.2, PP1.3)
    private void validateRegisterRequest(RegisterRequest request) {
        if (request == null
                || isBlank(request.getFirstName())
                || isBlank(request.getLastName())
                || isBlank(request.getEmail())
                || isBlank(request.getPassword())) {
            throw new BusinessException(
                    "Le prénom, le nom, l'email et le mot de passe sont obligatoires.");
        }

        if (!EmailUtils.isValid(EmailUtils.normalize(request.getEmail()))) {
            throw new BusinessException("Le format de l'adresse email est invalide.");
        }

        // Téléphone : facultatif (app mobile), mais valide s'il est renseigné
        if (!isBlank(request.getPhone())) {
            String phone = request.getPhone().replaceAll("[\\s.-]", "");

            if (!PHONE_PATTERN.matcher(phone).matches()) {
                throw new BusinessException(
                        "Le numéro de téléphone est invalide "
                                + "(8 chiffres, ex : 22 123 456).");
            }

            request.setPhone(phone);
        }

        validatePassword(request.getPassword());
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {

        validateRegisterRequest(request);
        request.setEmail(EmailUtils.normalize(request.getEmail()));

        if (userRepository.existsByEmailIgnoreCase(request.getEmail())) {
            throw new BusinessException("Cet email existe déjà !");
        }

        Role clientRole = roleRepository.findByName(RoleName.CLIENT)
                .orElseThrow(() ->
                        new BusinessException("Le rôle CLIENT n'existe pas !"));

        User user = new User();

        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setEmail(request.getEmail());
        user.setPhone(request.getPhone());
        user.setAddress(request.getAddress() == null ? "" : request.getAddress().trim());
        user.setCity(request.getCity() == null ? "" : request.getCity().trim());
        user.setState(request.getState() == null ? "" : request.getState().trim());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(clientRole);

        userRepository.save(user);

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()
                )
        );

        String token = jwtService.generateToken(user.getEmail(), user.getTokenVersion());

        UserDTO userDTO = UserMapper.toDTO(user);

        return new AuthResponse(
                token,
                "Inscription réussie !",
                userDTO
        );
    }

    public AuthResponse login(LoginRequest request) {

        String email = EmailUtils.normalize(request.getEmail());

        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            email,
                            request.getPassword()
                    )
            );
        } catch (DisabledException e) {
            throw new BusinessException(
                    "Votre compte est désactivé. Contactez l'administrateur.");
        } catch (BadCredentialsException e) {
            throw new BusinessException(
                    "Adresse e-mail ou mot de passe incorrect.");
        }

        User user = userRepository.findByLogin(email)
                .orElseThrow(() ->
                        new BusinessException("Utilisateur introuvable !"));

        String token = jwtService.generateToken(user.getEmail(), user.getTokenVersion());

        UserDTO userDTO = UserMapper.toDTO(user);

        return new AuthResponse(
                token,
                "Connexion réussie !",
                userDTO
        );
    }

    // Demande de réinitialisation du mot de passe (PP2.3)
    // Sans serveur SMTP, le lien est affiché dans la console du serveur.
    @Transactional
    public Map<String, Object> forgotPassword(ForgotPasswordRequest request) {

        String message = "Si cette adresse existe, un lien de "
                + "réinitialisation a été généré.";

        if (request == null || isBlank(request.getEmail())) {
            throw new BusinessException("L'adresse email est obligatoire.");
        }

        var userOpt = userRepository.findByLogin(EmailUtils.normalize(request.getEmail()));

        if (userOpt.isEmpty()) {
            return Map.of("message", message);
        }

        User user = userOpt.get();
        String token = UUID.randomUUID().toString();

        // Seule l'empreinte est stockée ; le jeton reste dans le lien
        user.setResetToken(hashToken(token));
        user.setResetTokenExpiry(LocalDateTime.now().plusMinutes(30));
        userRepository.save(user);

        System.out.println("Lien de réinitialisation : "
                + frontendUrl + "/reset-password?token=" + token);

        return Map.of("message", message);
    }

    @Transactional
    public Map<String, Object> resetPassword(ResetPasswordRequest request) {

        if (request == null || isBlank(request.getToken())) {
            throw new BusinessException("Jeton de réinitialisation invalide.");
        }

        validatePassword(request.getNewPassword());

        User user = userRepository.findByResetToken(hashToken(request.getToken()))
                .orElseThrow(() ->
                        new BusinessException("Jeton de réinitialisation invalide."));

        if (user.getResetTokenExpiry() == null
                || user.getResetTokenExpiry().isBefore(LocalDateTime.now())) {
            throw new BusinessException("Le lien de réinitialisation a expiré.");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        user.setResetToken(null);
        user.setResetTokenExpiry(null);
        // Les sessions ouvertes avant la réinitialisation sont invalidées
        user.setTokenVersion(user.getTokenVersion() + 1);
        userRepository.save(user);

        return Map.of("message", "Mot de passe réinitialisé avec succès.");
    }

    private String hashToken(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256")
                    .digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 indisponible", e);
        }
    }
}