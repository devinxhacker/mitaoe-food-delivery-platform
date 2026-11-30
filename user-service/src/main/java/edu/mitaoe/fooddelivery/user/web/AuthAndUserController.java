package edu.mitaoe.fooddelivery.user.web;

import edu.mitaoe.fooddelivery.common.domain.UserRole;
import edu.mitaoe.fooddelivery.user.domain.*;
import edu.mitaoe.fooddelivery.user.repository.AddressRepository;
import edu.mitaoe.fooddelivery.user.repository.UserRepository;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class AuthAndUserController {

    private final UserRepository userRepository;
    private final AddressRepository addressRepository;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    @Value("${jwt.secret}")
    private String jwtSecret;

    @PostMapping("/auth/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest req) {
        if (userRepository.findByEmail(req.getEmail()).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email already registered"));
        }

        User user = switch (req.getRole()) {
            case RESTAURANT_OWNER -> {
                RestaurantOwner owner = new RestaurantOwner();
                owner.setFssaiId(Objects.requireNonNullElse(req.getFssaiId(), "FSSAI-PENDING"));
                owner.setBankId(Objects.requireNonNullElse(req.getBankId(), "BANK-PENDING"));
                yield owner;
            }
            case DELIVERY_PARTNER -> {
                DeliveryPartner partner = new DeliveryPartner();
                partner.setVehicleNo(Objects.requireNonNullElse(req.getVehicleNo(), "MH-14-XX-0000"));
                yield partner;
            }
            case ADMIN -> {
                Admin admin = new Admin();
                admin.setAccessLvl(3);
                yield admin;
            }
            default -> new Customer();
        };

        user.setName(req.getName());
        user.setEmail(req.getEmail());
        user.setPhone(req.getPhone());
        user.setRole(req.getRole());
        user.setPasswordHash(passwordEncoder.encode(req.getPassword()));

        User saved = userRepository.save(user);
        String token = generateToken(saved);
        return ResponseEntity.ok(Map.of(
                "token", token,
                "userId", saved.getUserId(),
                "name", saved.getName(),
                "role", saved.getRole()
        ));
    }

    @PostMapping("/auth/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest req) {
        return userRepository.findByEmail(req.getEmail())
                .filter(u -> passwordEncoder.matches(req.getPassword(), u.getPasswordHash()))
                .map(u -> ResponseEntity.ok(Map.of(
                        "token", generateToken(u),
                        "userId", u.getUserId(),
                        "name", u.getName(),
                        "role", u.getRole()
                )))
                .orElseGet(() -> ResponseEntity.status(401).body(Map.of("error", "Invalid email or password. Please check your credentials and retry.")));
    }

    @GetMapping("/users/{userId}")
    public ResponseEntity<User> getUser(@PathVariable UUID userId) {
        return userRepository.findById(userId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/addresses/{userId}")
    public List<Address> getAddresses(@PathVariable UUID userId) {
        return addressRepository.findByUserId(userId);
    }

    @PostMapping("/addresses")
    public Address addAddress(@RequestBody Address address) {
        return addressRepository.save(address);
    }

    private String generateToken(User user) {
        SecretKey key = Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8));
        return Jwts.builder()
                .subject(user.getUserId().toString())
                .claim("role", user.getRole().name())
                .claim("name", user.getName())
                .issuedAt(Date.from(Instant.now()))
                .expiration(Date.from(Instant.now().plus(24, ChronoUnit.HOURS)))
                .signWith(key)
                .compact();
    }

    @Data
    public static class RegisterRequest {
        private String name;
        private String email;
        private String phone;
        private String password;
        private UserRole role = UserRole.CUSTOMER;
        private String fssaiId;
        private String bankId;
        private String vehicleNo;
    }

    @Data
    public static class LoginRequest {
        private String email;
        private String password;
    }
}
