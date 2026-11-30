package edu.mitaoe.fooddelivery.notification.web;

import com.fasterxml.jackson.databind.ObjectMapper;
import edu.mitaoe.fooddelivery.common.events.KafkaTopics;
import edu.mitaoe.fooddelivery.common.events.OrderDomainEvent;
import edu.mitaoe.fooddelivery.notification.domain.ReviewEntity;
import edu.mitaoe.fooddelivery.notification.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;
import java.util.concurrent.CopyOnWriteArrayList;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Slf4j
public class NotificationAndReviewController {

    private final ReviewRepository reviewRepository;
    private final ObjectMapper objectMapper;
    private final List<OrderDomainEvent> recentAlerts = new CopyOnWriteArrayList<>();

    @KafkaListener(
            topics = {
                    KafkaTopics.ORDER_PLACED,
                    KafkaTopics.PAYMENT_COMPLETED,
                    KafkaTopics.ORDER_ACCEPTED,
                    KafkaTopics.DRIVER_ASSIGNED,
                    KafkaTopics.ORDER_DELIVERED
            },
            groupId = "notification-fcm-twilio-group"
    )
    public void consumeDomainEvents(String rawPayload) {
        try {
            OrderDomainEvent event = objectMapper.readValue(rawPayload, OrderDomainEvent.class);
            recentAlerts.add(0, event);
            if (recentAlerts.size() > 100) {
                recentAlerts.remove(recentAlerts.size() - 1);
            }
            log.info("[FCM/Twilio Dispatch] Order={} Status={} Msg={}",
                    event.getOrderId(), event.getStatus(), event.getMessage());
        } catch (Exception e) {
            log.error("Notification parse error: {}", e.getMessage());
        }
    }

    @GetMapping("/notifications")
    public List<OrderDomainEvent> getNotifications() {
        return recentAlerts;
    }

    @PostMapping("/reviews")
    public ReviewEntity submitReview(@RequestBody ReviewEntity review) {
        return reviewRepository.save(review);
    }

    @GetMapping("/reviews/restaurant/{restId}")
    public List<ReviewEntity> getRestaurantReviews(@PathVariable UUID restId) {
        return reviewRepository.findByRestIdOrderByCreatedAtDesc(restId);
    }
}
