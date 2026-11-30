package edu.mitaoe.fooddelivery.restaurant.web;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import edu.mitaoe.fooddelivery.common.events.KafkaTopics;
import edu.mitaoe.fooddelivery.restaurant.domain.MenuItemDocument;
import edu.mitaoe.fooddelivery.restaurant.domain.RestaurantEntity;
import edu.mitaoe.fooddelivery.restaurant.repository.MenuItemMongoRepository;
import edu.mitaoe.fooddelivery.restaurant.repository.RestaurantJpaRepository;
import edu.mitaoe.fooddelivery.restaurant.repository.RestaurantSearchRepository;
import edu.mitaoe.fooddelivery.restaurant.search.RestaurantSearchDocument;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Slf4j
public class RestaurantMenuController {

    private final RestaurantJpaRepository restaurantRepo;
    private final MenuItemMongoRepository menuRepo;
    private final RestaurantSearchRepository searchRepo;
    private final StringRedisTemplate redisTemplate;
    private final KafkaTemplate<String, String> kafkaTemplate;
    private final JdbcTemplate jdbcTemplate;
    private final ObjectMapper objectMapper;

    @PostConstruct
    public void syncSearchIndexOnBoot() {
        try {
            List<RestaurantEntity> all = restaurantRepo.findAll();
            for (RestaurantEntity r : all) {
                List<String> dishes = menuRepo.findByRestId(r.getRestId().toString())
                        .stream().map(MenuItemDocument::getName).toList();
                searchRepo.save(RestaurantSearchDocument.builder()
                        .restId(r.getRestId().toString())
                        .name(r.getName())
                        .cuisine(r.getCuisine())
                        .cityId(r.getCityId())
                        .lat(r.getLat())
                        .lng(r.getLng())
                        .avgRating(r.getAvgRating())
                        .prepTimeMins(r.getPrepTimeMins())
                        .isOpen(r.getIsOpen())
                        .dishNames(dishes)
                        .build());
            }
        } catch (Exception e) {
            log.warn("Elasticsearch warmup deferred: {}", e.getMessage());
        }
    }

    @GetMapping("/restaurants")
    public List<RestaurantEntity> getRestaurants(
            @RequestParam(required = false) Double lat,
            @RequestParam(required = false) Double lng,
            @RequestParam(defaultValue = "8000") double radiusMeters,
            @RequestHeader(value = "X-User-Role", required = false) String role,
            @RequestHeader(value = "X-User-Id", required = false) UUID userId
    ) {
        List<RestaurantEntity> restaurants;
        if (lat != null && lng != null) {
            restaurants = restaurantRepo.findNearbyRestaurants(lat, lng, radiusMeters);
        } else {
            restaurants = restaurantRepo.findAll();
        }
        if ("ADMIN".equals(role)) return restaurants;
        if ("RESTAURANT_OWNER".equals(role) && userId != null) {
            return restaurants.stream().filter(r -> userId.equals(r.getOwnerId())).toList();
        }
        return restaurants.stream()
                .filter(r -> Boolean.TRUE.equals(r.getIsOpen()) && Boolean.TRUE.equals(r.getFssaiVerified()))
                .toList();
    }

    @PostMapping("/restaurants")
    public ResponseEntity<?> createRestaurant(
            @RequestBody RestaurantEntity req,
            @RequestHeader(value = "X-User-Role", required = false) String role,
            @RequestHeader(value = "X-User-Id", required = false) UUID userId
    ) {
        if (!"ADMIN".equals(role)
                && (!"RESTAURANT_OWNER".equals(role) || userId == null || !userId.equals(req.getOwnerId()))) {
            return ResponseEntity.status(403).body(Map.of("error", "Restaurant owner or admin access required"));
        }
        if (req.getRestId() == null) {
            req.setRestId(UUID.randomUUID());
        }
        jdbcTemplate.update("""
                INSERT INTO restaurants (rest_id, owner_id, name, cuisine, city_id, address_text, lat, lng, geo_point, avg_rating, prep_time_mins, is_open, fssai_verified)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ST_SetSRID(ST_MakePoint(?, ?), 4326), ?, ?, ?, ?)
                """,
                req.getRestId(), req.getOwnerId(), req.getName(), req.getCuisine(),
                req.getCityId() == null ? "PUNE" : req.getCityId(),
                req.getAddressText(), req.getLat(), req.getLng(),
                req.getLng(), req.getLat(),
                4.5, req.getPrepTimeMins() == null ? 25 : req.getPrepTimeMins(), true, false
        );
        syncSearchIndexOnBoot();
        return ResponseEntity.ok(restaurantRepo.findById(req.getRestId()).orElse(req));
    }

    @GetMapping("/menus/{restId}")
    public List<MenuItemDocument> getMenuByRestaurant(@PathVariable String restId) throws Exception {
        String cacheKey = "menu:rest:" + restId;
        String cached = redisTemplate.opsForValue().get(cacheKey);
        if (cached != null) {
            return objectMapper.readValue(cached, new TypeReference<>() {});
        }
        List<MenuItemDocument> items = menuRepo.findByRestId(restId);
        redisTemplate.opsForValue().set(cacheKey, objectMapper.writeValueAsString(items), Duration.ofMinutes(15));
        return items;
    }

    @PostMapping("/menus")
    public ResponseEntity<?> addMenuItem(
            @RequestBody MenuItemDocument item,
            @RequestHeader(value = "X-User-Role", required = false) String role,
            @RequestHeader(value = "X-User-Id", required = false) UUID userId
    ) {
        if (!canManageRestaurant(role, userId, item.getRestId())) {
            return ResponseEntity.status(403).body(Map.of("error", "You can only manage your own restaurant menu"));
        }
        if (item.getName() == null || item.getName().isBlank() || item.getPrice() == null
                || item.getPrice().signum() <= 0 || item.getRestId() == null || item.getRestId().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Menu item name and a positive price are required"));
        }
        MenuItemDocument saved = menuRepo.save(item);
        redisTemplate.delete("menu:rest:" + saved.getRestId());
        syncSearchIndexOnBoot();
        kafkaTemplate.send(KafkaTopics.MENU_UPDATED, saved.getRestId(), saved.getId());
        return ResponseEntity.ok(saved);
    }

    @PatchMapping("/menus/{itemId}/stock")
    public ResponseEntity<?> toggleStock(
            @PathVariable String itemId,
            @RequestBody Map<String, Boolean> body,
            @RequestHeader(value = "X-User-Role", required = false) String role,
            @RequestHeader(value = "X-User-Id", required = false) UUID userId
    ) {
        return menuRepo.findById(itemId).map(item -> {
            if (!canManageRestaurant(role, userId, item.getRestId())) {
                return ResponseEntity.status(403).<Object>body(Map.of("error", "You can only manage your own restaurant menu"));
            }
            item.setInStock(body.getOrDefault("inStock", true));
            MenuItemDocument updated = menuRepo.save(item);
            redisTemplate.delete("menu:rest:" + updated.getRestId());
            return ResponseEntity.ok((Object) updated);
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/search")
    public List<RestaurantSearchDocument> search(@RequestParam String q) {
        return searchRepo.findByNameContainingIgnoreCaseOrCuisineContainingIgnoreCaseOrDishNamesContainingIgnoreCase(q, q, q);
    }

    @PatchMapping("/restaurants/{restId}/verify")
    public ResponseEntity<RestaurantEntity> verifyRestaurant(
            @PathVariable UUID restId,
            @RequestHeader(value = "X-User-Role", required = false) String role
    ) {
        if (!"ADMIN".equals(role)) return ResponseEntity.status(403).build();
        return restaurantRepo.findById(restId).map(r -> {
            r.setFssaiVerified(true);
            return ResponseEntity.ok(restaurantRepo.save(r));
        }).orElse(ResponseEntity.notFound().build());
    }

    private boolean canManageRestaurant(String role, UUID userId, String restId) {
        if ("ADMIN".equals(role)) return true;
        if (!"RESTAURANT_OWNER".equals(role) || userId == null || restId == null) return false;
        UUID restaurantId;
        try {
            restaurantId = UUID.fromString(restId);
        } catch (IllegalArgumentException e) {
            return false;
        }
        Boolean ownsRestaurant = jdbcTemplate.queryForObject(
                "SELECT EXISTS (SELECT 1 FROM restaurants WHERE rest_id = ? AND owner_id = ?)",
                Boolean.class,
                restaurantId,
                userId
        );
        return Boolean.TRUE.equals(ownsRestaurant);
    }
}
