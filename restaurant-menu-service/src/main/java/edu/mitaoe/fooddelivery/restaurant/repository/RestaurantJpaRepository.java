package edu.mitaoe.fooddelivery.restaurant.repository;

import edu.mitaoe.fooddelivery.restaurant.domain.RestaurantEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface RestaurantJpaRepository extends JpaRepository<RestaurantEntity, UUID> {

    @Query(value = """
            SELECT * FROM restaurants r
            WHERE ST_DWithin(
                r.geo_point::geography,
                ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)::geography,
                :radiusMeters
            )
            AND r.is_open = TRUE
            ORDER BY r.avg_rating DESC
            """, nativeQuery = true)
    List<RestaurantEntity> findNearbyRestaurants(
            @Param("lat") double lat,
            @Param("lng") double lng,
            @Param("radiusMeters") double radiusMeters
    );
}
