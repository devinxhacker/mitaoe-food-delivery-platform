package edu.mitaoe.fooddelivery.common.domain;

public enum OrderState {
    PLACED,
    PAYMENT_PENDING,
    PAID,
    ACCEPTED,
    PREPARING,
    READY,
    PICKED_UP,
    DELIVERED,
    CANCELLED
}
