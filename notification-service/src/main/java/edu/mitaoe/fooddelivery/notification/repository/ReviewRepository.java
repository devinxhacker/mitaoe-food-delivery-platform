package edu.mitaoe.fooddelivery.notification.repository;

import edu.mitaoe.fooddelivery.notification.domain.ReviewEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ReviewRepository extends JpaRepository<ReviewEntity, UUID> {
    List<ReviewEntity> findByRestIdOrderByCreatedAtDesc(UUID restId);
}
