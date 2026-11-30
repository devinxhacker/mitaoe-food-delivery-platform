package edu.mitaoe.fooddelivery.user.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "admins")
@PrimaryKeyJoinColumn(name = "user_id")
@Getter
@Setter
public class Admin extends User {
    @Column(name = "access_lvl", nullable = false)
    private Integer accessLvl = 1;
}
