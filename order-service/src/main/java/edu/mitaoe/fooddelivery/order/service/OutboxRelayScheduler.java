package edu.mitaoe.fooddelivery.order.service;

import edu.mitaoe.fooddelivery.order.domain.OutboxEventEntity;
import edu.mitaoe.fooddelivery.order.repository.OutboxRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class OutboxRelayScheduler {

    private final OutboxRepository outboxRepository;
    private final KafkaTemplate<String, String> kafkaTemplate;

    @Scheduled(fixedDelay = 1000)
    @Transactional
    public void publishPendingEvents() {
        List<OutboxEventEntity> pending = outboxRepository.findTop50ByStatusOrderByCreatedAtAsc("PENDING");
        for (OutboxEventEntity event : pending) {
            try {
                kafkaTemplate.send(event.getTopic(), event.getAggregateId().toString(), event.getPayload()).get();
                event.setStatus("SENT");
                event.setSentAt(Instant.now());
                outboxRepository.save(event);
            } catch (Exception ex) {
                log.error("Outbox relay failed for event {}: {}", event.getEventId(), ex.getMessage());
            }
        }
    }
}
