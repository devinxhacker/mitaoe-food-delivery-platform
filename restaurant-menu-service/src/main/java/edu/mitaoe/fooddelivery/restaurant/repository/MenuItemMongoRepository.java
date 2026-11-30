package edu.mitaoe.fooddelivery.restaurant.repository;

import edu.mitaoe.fooddelivery.restaurant.domain.MenuItemDocument;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface MenuItemMongoRepository extends MongoRepository<MenuItemDocument, String> {
    List<MenuItemDocument> findByRestId(String restId);
}
