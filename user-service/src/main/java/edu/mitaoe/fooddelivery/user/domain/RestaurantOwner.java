package edu.mitaoe.fooddelivery.user.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "restaurant_owners")
@PrimaryKeyJoinColumn(name = "user_id")
@Getter
@Setter
public class RestaurantOwner extends User {
    @Column(name = "fssai_id", nullable = false)
    private String fssaiId;

    @Column(name = "bank_id", nullable = false)
    private String bankId;
}
