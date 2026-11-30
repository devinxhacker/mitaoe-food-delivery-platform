package edu.mitaoe.fooddelivery.common.events;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderDomainEvent {
    private UUID eventId;
    private UUID orderId;
    private UUID customerId;
    private UUID restaurantId;
    private UUID deliveryPartnerId;
    private String status;
    private BigDecimal totalAmount;
    private Double pickupLat;
    private Double pickupLng;
    private Double dropLat;
    private Double dropLng;
    private String message;
    private Instant occurredAt;
}
