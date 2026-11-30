package edu.mitaoe.fooddelivery.user.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "customers")
@PrimaryKeyJoinColumn(name = "user_id")
@Getter
@Setter
public class Customer extends User {
    @Column(name = "loyalty_pts", nullable = false)
    private Integer loyaltyPts = 0;
}
