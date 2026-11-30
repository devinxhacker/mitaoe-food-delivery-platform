package edu.mitaoe.fooddelivery.delivery.web;

import com.fasterxml.jackson.databind.ObjectMapper;
import edu.mitaoe.fooddelivery.common.events.KafkaTopics;
import edu.mitaoe.fooddelivery.common.events.OrderDomainEvent;
import edu.mitaoe.fooddelivery.delivery.domain.DeliveryEntity;
import edu.mitaoe.fooddelivery.delivery.repository.DeliveryRepository;
import jakarta.annotation.PostConstruct;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.data.geo.*;
import org.springframework.data.redis.connection.RedisGeoCommands;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/deliveries")
@RequiredArgsConstructor
public class DeliveryAndTrackingController {

    private static final String ACTIVE_DRIVERS_GEO_KEY = "drivers:active";

    private final DeliveryRepository deliveryRepository;
    private final JdbcTemplate jdbcTemplate;
    private final StringRedisTemplate redisTemplate;
    private final KafkaTemplate<String, String> kafkaTemplate;
    private final SimpMessagingTemplate messagingTemplate;
    private final ObjectMapper objectMapper;

    @PostConstruct
    public void seedDemoRiderLocation() {
        try {
            redisTemplate.opsForGeo().add(
                    ACTIVE_DRIVERS_GEO_KEY,
                    new Point(73.8925, 18.6768),
                    "33333333-3333-3333-3333-333333333333"
            );
        } catch (Exception ignored) {}
    }

    @KafkaListener(topics = {KafkaTopics.ORDER_ACCEPTED, KafkaTopics.ORDER_READY}, groupId = "delivery-matching-group")
    @Transactional
    public void onOrderReadyForDispatch(String rawPayload) throws Exception {
        OrderDomainEvent event = objectMapper.readValue(rawPayload, OrderDomainEvent.class);

        DeliveryEntity delivery = deliveryRepository.findByOrderId(event.getOrderId())
                .orElseGet(() -> {
                    DeliveryEntity d = new DeliveryEntity();
                    d.setOrderId(event.getOrderId());
                    d.setPickupLat(event.getPickupLat());
                    d.setPickupLng(event.getPickupLng());
                    d.setDropLat(event.getDropLat());
                    d.setDropLng(event.getDropLng());
                    d.setCurrentLat(event.getPickupLat());
                    d.setCurrentLng(event.getPickupLng());
                    d.setStatus("SEARCHING_DRIVER");
                    return deliveryRepository.save(d);
                });

        messagingTemplate.convertAndSend("/topic/rider/available-jobs", delivery);
    }

    @GetMapping("/available")
    public ResponseEntity<?> listAvailableDeliveries(
            @RequestHeader(value = "X-User-Role", required = false) String role
    ) {
        if (!"DELIVERY_PARTNER".equals(role) && !"ADMIN".equals(role)) {
            return ResponseEntity.status(403).body(Map.of("error", "Delivery partner or admin access required"));
        }
        return ResponseEntity.ok(deliveryRepository.findByStatus("SEARCHING_DRIVER"));
    }

    @GetMapping("/partner/{partnerId}")
    public ResponseEntity<?> getPartnerDeliveries(
            @PathVariable UUID partnerId,
            @RequestHeader(value = "X-User-Id", required = false) UUID userId,
            @RequestHeader(value = "X-User-Role", required = false) String role
    ) {
        if (!"ADMIN".equals(role) && (!"DELIVERY_PARTNER".equals(role) || !partnerId.equals(userId))) {
            return ResponseEntity.status(403).body(Map.of("error", "You can only view your own deliveries"));
        }
        return ResponseEntity.ok(deliveryRepository.findByPartnerId(partnerId));
    }

    @GetMapping("/order/{orderId}")
    public ResponseEntity<?> getByOrderId(
            @PathVariable UUID orderId,
            @RequestHeader(value = "X-User-Id", required = false) UUID userId,
            @RequestHeader(value = "X-User-Role", required = false) String role
    ) {
        return deliveryRepository.findByOrderId(orderId).map(delivery -> {
            boolean allowed = "ADMIN".equals(role);
            if ("CUSTOMER".equals(role) && userId != null) {
                Boolean ownsOrder = jdbcTemplate.queryForObject(
                        "SELECT EXISTS (SELECT 1 FROM orders WHERE order_id = ? AND cust_id = ?)",
                        Boolean.class,
                        orderId,
                        userId
                );
                allowed = Boolean.TRUE.equals(ownsOrder);
            } else if ("DELIVERY_PARTNER".equals(role)) {
                allowed = userId != null && userId.equals(delivery.getPartnerId());
            }
            return allowed ? ResponseEntity.ok(delivery) : ResponseEntity.status(403).build();
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{orderId}/claim")
    @Transactional
    public ResponseEntity<?> claimDelivery(
            @PathVariable UUID orderId,
            @RequestBody ClaimRequest req,
            @RequestHeader(value = "X-User-Id", required = false) UUID userId,
            @RequestHeader(value = "X-User-Role", required = false) String role
    ) throws Exception {
        if (!"DELIVERY_PARTNER".equals(role) || req.getPartnerId() == null || !req.getPartnerId().equals(userId)) {
            return ResponseEntity.status(403).body(Map.of("error", "You can only claim a delivery for your own account"));
        }
        String lockKey = "order:lock:" + orderId;
        Boolean acquired = redisTemplate.opsForValue()
                .setIfAbsent(lockKey, req.getPartnerId().toString(), Duration.ofSeconds(30));

        if (!Boolean.TRUE.equals(acquired)) {
            return ResponseEntity.status(409).body(Map.of(
                    "error", "Another delivery partner has already claimed this order."
            ));
        }

        DeliveryEntity delivery = deliveryRepository.findByOrderId(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Delivery record not found"));

        if (delivery.getPartnerId() != null) {
            return ResponseEntity.status(409).body(Map.of("error", "Order already assigned"));
        }

        delivery.setPartnerId(req.getPartnerId());
        delivery.setStatus("ASSIGNED");
        DeliveryEntity saved = deliveryRepository.save(delivery);

        OrderDomainEvent assignedEvent = OrderDomainEvent.builder()
                .eventId(UUID.randomUUID())
                .orderId(orderId)
                .deliveryPartnerId(req.getPartnerId())
                .status("PICKED_UP")
                .message("Delivery partner assigned and en route")
                .occurredAt(Instant.now())
                .build();

        kafkaTemplate.send(KafkaTopics.DRIVER_ASSIGNED, orderId.toString(), objectMapper.writeValueAsString(assignedEvent));
        messagingTemplate.convertAndSend("/topic/order/" + orderId, saved);

        return ResponseEntity.ok(saved);
    }

    @GetMapping("/nearby-drivers")
    public List<Map<String, Object>> findNearbyDrivers(
            @RequestParam double lat,
            @RequestParam double lng,
            @RequestParam(defaultValue = "5.0") double radiusKm
    ) {
        GeoResults<RedisGeoCommands.GeoLocation<String>> results = redisTemplate.opsForGeo().radius(
                ACTIVE_DRIVERS_GEO_KEY,
                new Circle(new Point(lng, lat), new Distance(radiusKm, Metrics.KILOMETERS))
        );
        if (results == null) return List.of();
        return results.getContent().stream()
                .map(r -> Map.<String, Object>of(
                        "partnerId", r.getContent().getName(),
                        "distanceKm", r.getDistance().getValue()
                ))
                .toList();
    }

    @MessageMapping("/gps/update")
    @PostMapping("/gps")
    @Transactional
    public ResponseEntity<DeliveryEntity> updateLiveGps(
            @RequestBody GpsPing ping,
            @RequestHeader(value = "X-User-Id", required = false) UUID userId,
            @RequestHeader(value = "X-User-Role", required = false) String role
    ) {
        if (!"DELIVERY_PARTNER".equals(role) || ping.getPartnerId() == null || !ping.getPartnerId().equals(userId)) {
            return ResponseEntity.status(403).build();
        }
        redisTemplate.opsForGeo().add(
                ACTIVE_DRIVERS_GEO_KEY,
                new Point(ping.getLng(), ping.getLat()),
                ping.getPartnerId().toString()
        );

        return deliveryRepository.findByOrderId(ping.getOrderId()).map(delivery -> {
            delivery.setCurrentLat(ping.getLat());
            delivery.setCurrentLng(ping.getLng());
            int eta = computeEtaMinutes(ping.getLat(), ping.getLng(), delivery.getDropLat(), delivery.getDropLng());
            delivery.setEtaMins(eta);
            DeliveryEntity updated = deliveryRepository.save(delivery);

            messagingTemplate.convertAndSend("/topic/order/" + ping.getOrderId(), updated);
            return ResponseEntity.ok(updated);
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{orderId}/complete")
    @Transactional
    public ResponseEntity<DeliveryEntity> completeDelivery(
            @PathVariable UUID orderId,
            @RequestHeader(value = "X-User-Id", required = false) UUID userId,
            @RequestHeader(value = "X-User-Role", required = false) String role
    ) throws Exception {
        return deliveryRepository.findByOrderId(orderId).map(delivery -> {
                if (!"DELIVERY_PARTNER".equals(role) || userId == null || !userId.equals(delivery.getPartnerId())) {
                return ResponseEntity.status(403).<DeliveryEntity>build();
            }
            delivery.setStatus("DELIVERED");
            delivery.setEtaMins(0);
            DeliveryEntity saved = deliveryRepository.save(delivery);

            try {
                OrderDomainEvent deliveredEvent = OrderDomainEvent.builder()
                        .eventId(UUID.randomUUID())
                        .orderId(orderId)
                        .deliveryPartnerId(delivery.getPartnerId())
                        .status("DELIVERED")
                        .message("Order delivered! Enjoy your meal.")
                        .occurredAt(Instant.now())
                        .build();
                kafkaTemplate.send(KafkaTopics.ORDER_DELIVERED, orderId.toString(), objectMapper.writeValueAsString(deliveredEvent));
            } catch (Exception e) {
                throw new RuntimeException(e);
            }

            messagingTemplate.convertAndSend("/topic/order/" + orderId, saved);
            return ResponseEntity.ok(saved);
        }).orElse(ResponseEntity.notFound().build());
    }

    private int computeEtaMinutes(double lat1, double lng1, double lat2, double lng2) {
        double dLat = Math.toRadians(lat2 - lat1);
        double dLng = Math.toRadians(lng2 - lng1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLng / 2) * Math.sin(dLng / 2);
        double km = 6371.0 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return Math.max(2, (int) Math.ceil((km / 24.0) * 60.0));
    }

    @Data
    public static class ClaimRequest {
        private UUID partnerId;
    }

    @Data
    public static class GpsPing {
        private UUID orderId;
        private UUID partnerId;
        private Double lat;
        private Double lng;
    }
}
