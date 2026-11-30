package edu.mitaoe.fooddelivery.user.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "delivery_partners")
@PrimaryKeyJoinColumn(name = "user_id")
@Getter
@Setter
public class DeliveryPartner extends User {
    @Column(name = "vehicle_no", nullable = false)
    private String vehicleNo;

    @Column(nullable = false)
    private String status = "ONLINE";

    @Column(nullable = false)
    private Double rating = 4.8;

    @Column(name = "current_lat")
    private Double currentLat;

    @Column(name = "current_lng")
    private Double currentLng;
}
