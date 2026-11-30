package edu.mitaoe.fooddelivery.order.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import edu.mitaoe.fooddelivery.common.domain.OrderState;
import edu.mitaoe.fooddelivery.common.events.KafkaTopics;
import edu.mitaoe.fooddelivery.common.events.OrderDomainEvent;
import edu.mitaoe.fooddelivery.order.domain.OutboxEventEntity;
import edu.mitaoe.fooddelivery.order.repository.OrderRepository;
import edu.mitaoe.fooddelivery.order.repository.OutboxRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Component
@RequiredArgsConstructor
@Slf4j
public class OrderSagaListener {

    private final OrderRepository orderRepository;
    private final OutboxRepository outboxRepository;
    private final JdbcTemplate jdbcTemplate;
    private final ObjectMapper objectMapper;

    @KafkaListener(topics = KafkaTopics.PAYMENT_COMPLETED, groupId = "order-saga-group")
    @Transactional
    public void onPaymentCompleted(String rawPayload) throws Exception {
        OrderDomainEvent event = objectMapper.readValue(rawPayload, OrderDomainEvent.class);
        if (alreadyProcessed(event.getEventId().toString())) return;

        orderRepository.findById(event.getOrderId()).ifPresent(order -> {
            order.setStatus(OrderState.PAID);
            order.setUpdatedAt(Instant.now());
            orderRepository.save(order);
            log.info("Order {} transitioned to PAID via SAGA", order.getOrderId());
        });
    }

    @KafkaListener(topics = KafkaTopics.PAYMENT_FAILED, groupId = "order-saga-group")
    @Transactional
    public void onPaymentFailed(String rawPayload) throws Exception {
        OrderDomainEvent event = objectMapper.readValue(rawPayload, OrderDomainEvent.class);
        if (alreadyProcessed(event.getEventId().toString())) return;

        orderRepository.findById(event.getOrderId()).ifPresent(order -> {
            order.setStatus(OrderState.CANCELLED);
            order.setUpdatedAt(Instant.now());
            orderRepository.save(order);

            OutboxEventEntity cancelOutbox = new OutboxEventEntity();
            cancelOutbox.setAggregateId(order.getOrderId());
            cancelOutbox.setOrderId(order.getOrderId());
            cancelOutbox.setTopic(KafkaTopics.ORDER_CANCELLED);
            cancelOutbox.setPayload(rawPayload);
            outboxRepository.save(cancelOutbox);
        });
    }

    @KafkaListener(topics = KafkaTopics.DRIVER_ASSIGNED, groupId = "order-saga-group")
    @Transactional
    public void onDriverAssigned(String rawPayload) throws Exception {
        OrderDomainEvent event = objectMapper.readValue(rawPayload, OrderDomainEvent.class);
        if (alreadyProcessed(event.getEventId().toString())) return;

        orderRepository.findById(event.getOrderId()).ifPresent(order -> {
            if (order.getStatus() == OrderState.READY || order.getStatus() == OrderState.PREPARING || order.getStatus() == OrderState.ACCEPTED) {
                order.setStatus(OrderState.PICKED_UP);
                order.setUpdatedAt(Instant.now());
                orderRepository.save(order);
            }
        });
    }

    @KafkaListener(topics = KafkaTopics.ORDER_DELIVERED, groupId = "order-saga-group")
    @Transactional
    public void onOrderDelivered(String rawPayload) throws Exception {
        OrderDomainEvent event = objectMapper.readValue(rawPayload, OrderDomainEvent.class);
        if (alreadyProcessed(event.getEventId().toString())) return;

        orderRepository.findById(event.getOrderId()).ifPresent(order -> {
            order.setStatus(OrderState.DELIVERED);
            order.setUpdatedAt(Instant.now());
            orderRepository.save(order);
        });
    }

    private boolean alreadyProcessed(String eventId) {
        int inserted = jdbcTemplate.update(
                "INSERT INTO processed_events (event_id, consumer_group) VALUES (?, 'order-saga-group') ON CONFLICT DO NOTHING",
                eventId
        );
        return inserted == 0;
    }
}
