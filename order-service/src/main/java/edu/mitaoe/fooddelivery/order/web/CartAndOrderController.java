package edu.mitaoe.fooddelivery.order.web;

import com.fasterxml.jackson.databind.ObjectMapper;
import edu.mitaoe.fooddelivery.common.domain.OrderState;
import edu.mitaoe.fooddelivery.common.events.KafkaTopics;
import edu.mitaoe.fooddelivery.common.events.OrderDomainEvent;
import edu.mitaoe.fooddelivery.common.pricing.TransparentPriceBreakdown;
import edu.mitaoe.fooddelivery.order.domain.OrderEntity;
import edu.mitaoe.fooddelivery.order.domain.OrderItemEntity;
import edu.mitaoe.fooddelivery.order.domain.OutboxEventEntity;
import edu.mitaoe.fooddelivery.order.repository.OrderRepository;
import edu.mitaoe.fooddelivery.order.repository.OutboxRepository;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class CartAndOrderController {

    private final OrderRepository orderRepository;
    private final OutboxRepository outboxRepository;
    private final StringRedisTemplate redisTemplate;
    private final JdbcTemplate jdbcTemplate;
    private final ObjectMapper objectMapper;

    @PutMapping("/cart/{custId}")
    public ResponseEntity<?> saveCart(@PathVariable String custId, @RequestBody Map<String, Object> cartPayload) throws Exception {
        String key = "cart:" + custId;
        redisTemplate.opsForHash().put(key, "items_json", objectMapper.writeValueAsString(cartPayload));
        redisTemplate.expire(key, Duration.ofHours(24));
        return ResponseEntity.ok(Map.of("status", "SAVED", "ttlHours", 24));
    }

    @GetMapping("/cart/{custId}")
    public ResponseEntity<?> getCart(@PathVariable String custId) throws Exception {
        Object json = redisTemplate.opsForHash().get("cart:" + custId, "items_json");
        if (json == null) return ResponseEntity.ok(Map.of("items", List.of()));
        return ResponseEntity.ok(objectMapper.readValue(json.toString(), Map.class));
    }

    @PostMapping("/coupons/preview")
    public TransparentPriceBreakdown previewPricing(@RequestBody PricingPreviewRequest req) {
        double discountPct = 0.0;
        BigDecimal maxDiscount = BigDecimal.ZERO;
        if (req.getCouponCode() != null && !req.getCouponCode().isBlank()) {
            List<Map<String, Object>> rows = jdbcTemplate.queryForList(
                    "SELECT discount_pct, max_discount FROM coupons WHERE UPPER(code) = UPPER(?) AND valid_until >= CURRENT_DATE",
                    req.getCouponCode()
            );
            if (!rows.isEmpty()) {
                discountPct = ((Number) rows.get(0).get("discount_pct")).doubleValue();
                maxDiscount = (BigDecimal) rows.get(0).get("max_discount");
            }
        }
        return TransparentPriceBreakdown.calculate(req.getItemSubtotal(), req.getDistanceKm(), discountPct, maxDiscount);
    }

    @PostMapping("/orders")
    @Transactional
    public ResponseEntity<OrderEntity> placeOrder(
            @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKeyHeader,
            @RequestBody PlaceOrderRequest req,
            @RequestHeader(value = "X-User-Role", required = false) String role,
            @RequestHeader(value = "X-User-Id", required = false) UUID userId
    ) throws Exception {
        if (!"CUSTOMER".equals(role) || userId == null || !userId.equals(req.getCustId())) {
            return ResponseEntity.status(403).build();
        }
        if (req.getItems() == null || req.getItems().isEmpty()
                || req.getItems().stream().anyMatch(item -> item.getQty() == null || item.getQty() <= 0
                || item.getPrice() == null || item.getPrice().signum() <= 0)) {
            return ResponseEntity.badRequest().build();
        }
        Boolean validAddress = jdbcTemplate.queryForObject(
                "SELECT EXISTS (SELECT 1 FROM addresses WHERE addr_id = ? AND user_id = ?)",
                Boolean.class,
                req.getAddrId(),
                userId
        );
        Boolean availableRestaurant = jdbcTemplate.queryForObject(
                "SELECT EXISTS (SELECT 1 FROM restaurants WHERE rest_id = ? AND is_open = TRUE AND fssai_verified = TRUE)",
                Boolean.class,
                req.getRestId()
        );
        if (!Boolean.TRUE.equals(validAddress) || !Boolean.TRUE.equals(availableRestaurant)) {
            return ResponseEntity.badRequest().build();
        }

        String idemKey = (idempotencyKeyHeader != null && !idempotencyKeyHeader.isBlank())
                ? idempotencyKeyHeader
                : UUID.randomUUID().toString();

        Optional<OrderEntity> existing = orderRepository.findByIdempotencyKey(idemKey);
        if (existing.isPresent()) {
            return ResponseEntity.ok(existing.get());
        }

        BigDecimal subtotal = req.getItems().stream()
                .map(i -> i.getPrice().multiply(BigDecimal.valueOf(i.getQty())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        double discountPct = 0.0;
        BigDecimal maxDiscount = BigDecimal.ZERO;
        if (req.getCouponCode() != null && !req.getCouponCode().isBlank()) {
            List<Map<String, Object>> rows = jdbcTemplate.queryForList(
                    "SELECT discount_pct, max_discount FROM coupons WHERE UPPER(code) = UPPER(?) AND valid_until >= CURRENT_DATE",
                    req.getCouponCode()
            );
            if (!rows.isEmpty()) {
                discountPct = ((Number) rows.get(0).get("discount_pct")).doubleValue();
                maxDiscount = (BigDecimal) rows.get(0).get("max_discount");
            }
        }

        TransparentPriceBreakdown bill = TransparentPriceBreakdown.calculate(subtotal, 3.2, discountPct, maxDiscount);

        OrderEntity order = new OrderEntity();
        order.setCustId(req.getCustId());
        order.setRestId(req.getRestId());
        order.setAddrId(req.getAddrId());
        order.setStatus(OrderState.PLACED);
        order.setItemSubtotal(bill.getItemSubtotal());
        order.setDeliveryFee(bill.getDeliveryFee());
        order.setPackagingFee(bill.getPackagingFee());
        order.setPlatformFee(bill.getPlatformFee());
        order.setTaxAmount(bill.getTaxAmount());
        order.setDiscountAmount(bill.getDiscountAmount());
        order.setTotalAmt(bill.getTotalAmount());
        order.setCouponCode(req.getCouponCode());
        order.setDeliveryInstructions(req.getDeliveryInstructions());
        order.setIdempotencyKey(idemKey);

        for (OrderItemDto dto : req.getItems()) {
            OrderItemEntity item = new OrderItemEntity();
            item.setOrder(order);
            item.setItemId(dto.getItemId());
            item.setItemName(dto.getItemName());
            item.setQty(dto.getQty());
            item.setPriceSnapshot(dto.getPrice());
            order.getItems().add(item);
        }

        OrderEntity savedOrder = orderRepository.save(order);

        Map<String, Object> restCoords = jdbcTemplate.queryForMap("SELECT lat, lng FROM restaurants WHERE rest_id = ?", savedOrder.getRestId());
        Map<String, Object> addrCoords = jdbcTemplate.queryForMap("SELECT lat, lng FROM addresses WHERE addr_id = ?", savedOrder.getAddrId());

        OrderDomainEvent event = OrderDomainEvent.builder()
                .eventId(UUID.randomUUID())
                .orderId(savedOrder.getOrderId())
                .customerId(savedOrder.getCustId())
                .restaurantId(savedOrder.getRestId())
                .status(savedOrder.getStatus().name())
                .totalAmount(savedOrder.getTotalAmt())
                .pickupLat(((Number) restCoords.get("lat")).doubleValue())
                .pickupLng(((Number) restCoords.get("lng")).doubleValue())
                .dropLat(((Number) addrCoords.get("lat")).doubleValue())
                .dropLng(((Number) addrCoords.get("lng")).doubleValue())
                .message("New order placed and awaiting confirmation")
                .occurredAt(Instant.now())
                .build();

        OutboxEventEntity outbox = new OutboxEventEntity();
        outbox.setAggregateId(savedOrder.getOrderId());
        outbox.setOrderId(savedOrder.getOrderId());
        outbox.setTopic(KafkaTopics.ORDER_PLACED);
        outbox.setPayload(objectMapper.writeValueAsString(event));
        outboxRepository.save(outbox);

        redisTemplate.delete("cart:" + req.getCustId());

        return ResponseEntity.ok(savedOrder);
    }

    @PatchMapping("/orders/{orderId}/status")
    @Transactional
    public ResponseEntity<OrderEntity> transitionOrderState(
            @PathVariable UUID orderId,
            @RequestBody Map<String, String> body,
            @RequestHeader(value = "X-User-Role", required = false) String role,
            @RequestHeader(value = "X-User-Id", required = false) UUID userId
    ) throws Exception {
        if (!"ADMIN".equals(role) && !"RESTAURANT_OWNER".equals(role)) {
            return ResponseEntity.status(403).build();
        }
        OrderState nextState;
        try {
            nextState = OrderState.valueOf(body.get("status"));
        } catch (IllegalArgumentException | NullPointerException e) {
            return ResponseEntity.badRequest().build();
        }
        return orderRepository.findById(orderId).map(order -> {
            if ("RESTAURANT_OWNER".equals(role) && !isRestaurantOwner(order.getRestId(), userId)) {
                return ResponseEntity.status(403).<OrderEntity>build();
            }
            if (!isValidTransition(order.getStatus(), nextState)) {
                return ResponseEntity.badRequest().<OrderEntity>build();
            }
            order.setStatus(nextState);
            order.setUpdatedAt(Instant.now());
            OrderEntity updated = orderRepository.save(order);

            try {
                Map<String, Object> restCoords = jdbcTemplate.queryForMap("SELECT lat, lng FROM restaurants WHERE rest_id = ?", updated.getRestId());
                Map<String, Object> addrCoords = jdbcTemplate.queryForMap("SELECT lat, lng FROM addresses WHERE addr_id = ?", updated.getAddrId());

                String topic = switch (nextState) {
                    case ACCEPTED -> KafkaTopics.ORDER_ACCEPTED;
                    case READY -> KafkaTopics.ORDER_READY;
                    case DELIVERED -> KafkaTopics.ORDER_DELIVERED;
                    case CANCELLED -> KafkaTopics.ORDER_CANCELLED;
                    default -> null;
                };

                if (topic != null) {
                    OrderDomainEvent event = OrderDomainEvent.builder()
                            .eventId(UUID.randomUUID())
                            .orderId(updated.getOrderId())
                            .customerId(updated.getCustId())
                            .restaurantId(updated.getRestId())
                            .status(nextState.name())
                            .totalAmount(updated.getTotalAmt())
                            .pickupLat(((Number) restCoords.get("lat")).doubleValue())
                            .pickupLng(((Number) restCoords.get("lng")).doubleValue())
                            .dropLat(((Number) addrCoords.get("lat")).doubleValue())
                            .dropLng(((Number) addrCoords.get("lng")).doubleValue())
                            .message("Order status updated to " + nextState.name())
                            .occurredAt(Instant.now())
                            .build();

                    OutboxEventEntity outbox = new OutboxEventEntity();
                    outbox.setAggregateId(updated.getOrderId());
                    outbox.setOrderId(updated.getOrderId());
                    outbox.setTopic(topic);
                    outbox.setPayload(objectMapper.writeValueAsString(event));
                    outboxRepository.save(outbox);
                }
            } catch (Exception e) {
                throw new RuntimeException(e);
            }

            return ResponseEntity.ok(updated);
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/orders/{orderId}/cancel")
    @Transactional
    public ResponseEntity<?> cancelWithinGraceWindow(
            @PathVariable UUID orderId,
            @RequestHeader(value = "X-User-Role", required = false) String role,
            @RequestHeader(value = "X-User-Id", required = false) UUID userId
    ) {
        return orderRepository.findById(orderId).map(order -> {
            if (!"ADMIN".equals(role) && (!"CUSTOMER".equals(role) || !order.getCustId().equals(userId))) {
                return ResponseEntity.status(403).body(Map.of("error", "You can only cancel your own orders"));
            }
            long elapsedSeconds = Duration.between(order.getCreatedAt(), Instant.now()).getSeconds();
            if (elapsedSeconds > 60 || (order.getStatus() != OrderState.PLACED && order.getStatus() != OrderState.PAYMENT_PENDING)) {
                return ResponseEntity.badRequest().body(Map.of(
                        "error", "The 60-second instant cancellation window has closed because preparation has started."
                ));
            }
            order.setStatus(OrderState.CANCELLED);
            order.setUpdatedAt(Instant.now());
            return ResponseEntity.ok(orderRepository.save(order));
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/orders")
    public ResponseEntity<?> listOrders(
            @RequestHeader(value = "X-User-Role", required = false) String role,
            @RequestHeader(value = "X-User-Id", required = false) UUID userId,
            @RequestParam(required = false) UUID custId,
            @RequestParam(required = false) UUID restId
    ) {
        if (role == null || userId == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Authentication is required"));
        }
        if ("ADMIN".equals(role)) {
            if (custId != null) return ResponseEntity.ok(orderRepository.findByCustIdOrderByCreatedAtDesc(custId));
            if (restId != null) return ResponseEntity.ok(orderRepository.findByRestIdOrderByCreatedAtDesc(restId));
            return ResponseEntity.ok(orderRepository.findAll());
        }
        if ("CUSTOMER".equals(role)) {
            if (custId != null && !custId.equals(userId)) {
                return ResponseEntity.status(403).body(Map.of("error", "You can only view your own orders"));
            }
            return ResponseEntity.ok(orderRepository.findByCustIdOrderByCreatedAtDesc(userId));
        }
        if ("RESTAURANT_OWNER".equals(role)) {
            List<UUID> ownedRestaurants = jdbcTemplate.query(
                    "SELECT rest_id FROM restaurants WHERE owner_id = ?",
                    (rs, row) -> rs.getObject("rest_id", UUID.class),
                    userId
            );
            if (restId != null) {
                if (!ownedRestaurants.contains(restId)) {
                    return ResponseEntity.status(403).body(Map.of("error", "You can only view your restaurant orders"));
                }
                return ResponseEntity.ok(orderRepository.findByRestIdOrderByCreatedAtDesc(restId));
            }
            return ResponseEntity.ok(ownedRestaurants.stream()
                    .flatMap(id -> orderRepository.findByRestIdOrderByCreatedAtDesc(id).stream())
                    .sorted(Comparator.comparing(OrderEntity::getCreatedAt).reversed())
                    .toList());
        }
        return ResponseEntity.status(403).body(Map.of("error", "This account cannot view orders"));
    }

    private boolean isRestaurantOwner(UUID restaurantId, UUID ownerId) {
        if (ownerId == null) return false;
        Boolean ownsRestaurant = jdbcTemplate.queryForObject(
                "SELECT EXISTS (SELECT 1 FROM restaurants WHERE rest_id = ? AND owner_id = ?)",
                Boolean.class,
                restaurantId,
                ownerId
        );
        return Boolean.TRUE.equals(ownsRestaurant);
    }

    private boolean isValidTransition(OrderState current, OrderState next) {
        if (current == next) return true;
        if (next == OrderState.CANCELLED) {
            return current != OrderState.DELIVERED && current != OrderState.CANCELLED;
        }
        return switch (current) {
            case PLACED, PAID -> next == OrderState.ACCEPTED;
            case ACCEPTED -> next == OrderState.PREPARING;
            case PREPARING -> next == OrderState.READY;
            default -> false;
        };
    }

    @Data
    public static class PricingPreviewRequest {
        private BigDecimal itemSubtotal;
        private double distanceKm = 3.2;
        private String couponCode;
    }

    @Data
    public static class PlaceOrderRequest {
        private UUID custId;
        private UUID restId;
        private UUID addrId;
        private String couponCode;
        private String deliveryInstructions;
        private List<OrderItemDto> items;
    }

    @Data
    public static class OrderItemDto {
        private String itemId;
        private String itemName;
        private Integer qty;
        private BigDecimal price;
    }
}
