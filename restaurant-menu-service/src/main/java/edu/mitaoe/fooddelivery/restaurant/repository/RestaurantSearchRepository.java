package edu.mitaoe.fooddelivery.restaurant.repository;

import edu.mitaoe.fooddelivery.restaurant.search.RestaurantSearchDocument;
import org.springframework.data.elasticsearch.repository.ElasticsearchRepository;

import java.util.List;

public interface RestaurantSearchRepository extends ElasticsearchRepository<RestaurantSearchDocument, String> {
    List<RestaurantSearchDocument> findByNameContainingIgnoreCaseOrCuisineContainingIgnoreCaseOrDishNamesContainingIgnoreCase(
            String name, String cuisine, String dishName
    );
}
