package edu.mitaoe.fooddelivery.notification.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "reviews")
@Getter
@Setter
public class ReviewEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "review_id")
    private UUID reviewId;

    @Column(name = "order_id", nullable = false, unique = true)
    private UUID orderId;

    @Column(name = "cust_id", nullable = false)
    private UUID custId;

    @Column(name = "rest_id", nullable = false)
    private UUID restId;

    @Column(name = "partner_id")
    private UUID partnerId;

    @Column(name = "rest_rating", nullable = false)
    private Integer restRating;

    @Column(name = "driver_rating", nullable = false)
    private Integer driverRating;

    private String comment;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();
}
