package edu.mitaoe.fooddelivery.order.repository;

import edu.mitaoe.fooddelivery.order.domain.OrderEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface OrderRepository extends JpaRepository<OrderEntity, UUID> {
    Optional<OrderEntity> findByIdempotencyKey(String idempotencyKey);
    List<OrderEntity> findByCustIdOrderByCreatedAtDesc(UUID custId);
    List<OrderEntity> findByRestIdOrderByCreatedAtDesc(UUID restId);
}
