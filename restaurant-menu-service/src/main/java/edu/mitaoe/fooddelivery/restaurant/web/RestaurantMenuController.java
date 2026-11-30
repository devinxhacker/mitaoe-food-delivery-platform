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
            @RequestParam(defaultValue = "8000") double radiusMeters
    ) {
        if (lat != null && lng != null) {
            return restaurantRepo.findNearbyRestaurants(lat, lng, radiusMeters);
        }
        return restaurantRepo.findAll();
    }

    @PostMapping("/restaurants")
    public RestaurantEntity createRestaurant(@RequestBody RestaurantEntity req) {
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
        return restaurantRepo.findById(req.getRestId()).orElse(req);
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
    public MenuItemDocument addMenuItem(@RequestBody MenuItemDocument item) {
        MenuItemDocument saved = menuRepo.save(item);
        redisTemplate.delete("menu:rest:" + saved.getRestId());
        syncSearchIndexOnBoot();
        kafkaTemplate.send(KafkaTopics.MENU_UPDATED, saved.getRestId(), saved.getId());
        return saved;
    }

    @PatchMapping("/menus/{itemId}/stock")
    public ResponseEntity<MenuItemDocument> toggleStock(@PathVariable String itemId, @RequestBody Map<String, Boolean> body) {
        return menuRepo.findById(itemId).map(item -> {
            item.setInStock(body.getOrDefault("inStock", true));
            MenuItemDocument updated = menuRepo.save(item);
            redisTemplate.delete("menu:rest:" + updated.getRestId());
            return ResponseEntity.ok(updated);
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/search")
    public List<RestaurantSearchDocument> search(@RequestParam String q) {
        return searchRepo.findByNameContainingIgnoreCaseOrCuisineContainingIgnoreCaseOrDishNamesContainingIgnoreCase(q, q, q);
    }

    @PatchMapping("/restaurants/{restId}/verify")
    public ResponseEntity<RestaurantEntity> verifyRestaurant(@PathVariable UUID restId) {
        return restaurantRepo.findById(restId).map(r -> {
            r.setFssaiVerified(true);
            return ResponseEntity.ok(restaurantRepo.save(r));
        }).orElse(ResponseEntity.notFound().build());
    }
}
