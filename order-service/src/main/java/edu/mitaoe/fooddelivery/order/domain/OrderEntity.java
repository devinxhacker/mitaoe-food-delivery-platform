package edu.mitaoe.fooddelivery.order.domain;

import edu.mitaoe.fooddelivery.common.domain.OrderState;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "orders")
@Getter
@Setter
public class OrderEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "order_id")
    private UUID orderId;

    @Column(name = "cust_id", nullable = false)
    private UUID custId;

    @Column(name = "rest_id", nullable = false)
    private UUID restId;

    @Column(name = "addr_id", nullable = false)
    private UUID addrId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private OrderState status;

    @Column(name = "item_subtotal", nullable = false)
    private BigDecimal itemSubtotal;

    @Column(name = "delivery_fee", nullable = false)
    private BigDecimal deliveryFee;

    @Column(name = "packaging_fee", nullable = false)
    private BigDecimal packagingFee;

    @Column(name = "platform_fee", nullable = false)
    private BigDecimal platformFee;

    @Column(name = "tax_amount", nullable = false)
    private BigDecimal taxAmount;

    @Column(name = "discount_amount", nullable = false)
    private BigDecimal discountAmount;

    @Column(name = "total_amt", nullable = false)
    private BigDecimal totalAmt;

    @Column(name = "coupon_code")
    private String couponCode;

    @Column(name = "delivery_instructions")
    private String deliveryInstructions;

    @Column(name = "idempotency_key", nullable = false, unique = true)
    private String idempotencyKey;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, fetch = FetchType.EAGER)
    private List<OrderItemEntity> items = new ArrayList<>();
}
