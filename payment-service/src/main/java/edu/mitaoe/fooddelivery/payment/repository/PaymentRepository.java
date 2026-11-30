package edu.mitaoe.fooddelivery.payment.repository;

import edu.mitaoe.fooddelivery.payment.domain.PaymentEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface PaymentRepository extends JpaRepository<PaymentEntity, UUID> {
    Optional<PaymentEntity> findByOrderId(UUID orderId);
    Optional<PaymentEntity> findByIdempotencyKey(String idempotencyKey);
}
