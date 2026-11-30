package edu.mitaoe.fooddelivery.common.events;

public final class KafkaTopics {
    private KafkaTopics() {}

    public static final String ORDER_PLACED = "order.placed";
    public static final String PAYMENT_COMPLETED = "payment.completed";
    public static final String PAYMENT_FAILED = "payment.failed";
    public static final String ORDER_ACCEPTED = "order.accepted";
    public static final String ORDER_READY = "order.ready";
    public static final String DRIVER_ASSIGNED = "driver.assigned";
    public static final String ORDER_DELIVERED = "order.delivered";
    public static final String ORDER_CANCELLED = "order.cancelled";
    public static final String MENU_UPDATED = "menu.updated";
}
