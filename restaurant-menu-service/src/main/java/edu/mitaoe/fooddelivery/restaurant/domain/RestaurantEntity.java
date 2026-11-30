package edu.mitaoe.fooddelivery.restaurant.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "restaurants")
@Getter
@Setter
public class RestaurantEntity {
    @Id
    @Column(name = "rest_id")
    private UUID restId;

    @Column(name = "owner_id", nullable = false)
    private UUID ownerId;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String cuisine;

    @Column(name = "city_id", nullable = false)
    private String cityId;

    @Column(name = "address_text", nullable = false)
    private String addressText;

    @Column(nullable = false)
    private Double lat;

    @Column(nullable = false)
    private Double lng;

    @Column(name = "avg_rating", nullable = false)
    private Double avgRating;

    @Column(name = "prep_time_mins", nullable = false)
    private Integer prepTimeMins;

    @Column(name = "is_open", nullable = false)
    private Boolean isOpen;

    @Column(name = "fssai_verified", nullable = false)
    private Boolean fssaiVerified;
}
