package edu.mitaoe.fooddelivery.delivery.repository;

import edu.mitaoe.fooddelivery.delivery.domain.DeliveryEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface DeliveryRepository extends JpaRepository<DeliveryEntity, UUID> {
    Optional<DeliveryEntity> findByOrderId(UUID orderId);
    List<DeliveryEntity> findByStatus(String status);
    List<DeliveryEntity> findByPartnerId(UUID partnerId);
}
