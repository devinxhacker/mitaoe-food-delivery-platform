package edu.mitaoe.fooddelivery.payment.web;

import com.fasterxml.jackson.databind.ObjectMapper;
import edu.mitaoe.fooddelivery.common.events.KafkaTopics;
import edu.mitaoe.fooddelivery.common.events.OrderDomainEvent;
import edu.mitaoe.fooddelivery.payment.domain.PaymentEntity;
import edu.mitaoe.fooddelivery.payment.repository.PaymentRepository;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentRepository paymentRepository;
    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;

    @KafkaListener(topics = KafkaTopics.ORDER_PLACED, groupId = "payment-service-group")
    @Transactional
    public void onOrderPlaced(String rawPayload) throws Exception {
        OrderDomainEvent event = objectMapper.readValue(rawPayload, OrderDomainEvent.class);
        if (paymentRepository.findByOrderId(event.getOrderId()).isPresent()) {
            return;
        }
        PaymentEntity intent = new PaymentEntity();
        intent.setOrderId(event.getOrderId());
        intent.setIdempotencyKey("pay-" + event.getOrderId());
        intent.setGateway("RAZORPAY");
        intent.setMethod("UPI");
        intent.setAmount(event.getTotalAmount());
        intent.setStatus("PENDING");
        paymentRepository.save(intent);
    }

    @PostMapping("/payments/confirm")
    @Transactional
    public ResponseEntity<?> confirmPayment(@RequestBody ConfirmPaymentRequest req) throws Exception {
        PaymentEntity payment = paymentRepository.findByOrderId(req.getOrderId())
                .orElseGet(() -> {
                    PaymentEntity p = new PaymentEntity();
                    p.setOrderId(req.getOrderId());
                    p.setIdempotencyKey("pay-" + req.getOrderId());
                    p.setAmount(req.getAmount() == null ? BigDecimal.ZERO : req.getAmount());
                    return p;
                });

        if ("SUCCESS".equals(payment.getStatus())) {
            return ResponseEntity.ok(payment);
        }

        payment.setGateway(req.getGateway() == null ? "RAZORPAY" : req.getGateway());
        payment.setMethod(req.getMethod() == null ? "UPI" : req.getMethod());
        payment.setGatewayTxnId("txn_" + UUID.randomUUID().toString().substring(0, 12));
        payment.setStatus(req.isSimulateFailure() ? "FAILED" : "SUCCESS");
        PaymentEntity saved = paymentRepository.save(payment);

        OrderDomainEvent resultEvent = OrderDomainEvent.builder()
                .eventId(UUID.randomUUID())
                .orderId(saved.getOrderId())
                .status(saved.getStatus())
                .totalAmount(saved.getAmount())
                .message(req.isSimulateFailure()
                        ? "UPI timed out — retry or pay via Card"
                        : "Payment verified via " + saved.getGateway())
                .occurredAt(Instant.now())
                .build();

        String topic = req.isSimulateFailure() ? KafkaTopics.PAYMENT_FAILED : KafkaTopics.PAYMENT_COMPLETED;
        kafkaTemplate.send(topic, saved.getOrderId().toString(), objectMapper.writeValueAsString(resultEvent));

        if (req.isSimulateFailure()) {
            return ResponseEntity.status(402).body(Map.of(
                    "status", "FAILED",
                    "userMessage", "UPI timed out — retry or pay via Card"
            ));
        }

        return ResponseEntity.ok(saved);
    }

    @PostMapping("/webhooks/payment-gateway")
    @Transactional
    public ResponseEntity<?> handleGatewayWebhook(
            @RequestHeader(value = "X-Webhook-Signature", defaultValue = "verified") String signature,
            @RequestBody ConfirmPaymentRequest webhookPayload
    ) throws Exception {
        return confirmPayment(webhookPayload);
    }

    @Data
    public static class ConfirmPaymentRequest {
        private UUID orderId;
        private String gateway;
        private String method;
        private BigDecimal amount;
        private boolean simulateFailure;
    }
}
