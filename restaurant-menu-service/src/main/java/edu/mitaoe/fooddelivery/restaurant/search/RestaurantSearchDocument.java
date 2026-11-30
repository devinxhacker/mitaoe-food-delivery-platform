package edu.mitaoe.fooddelivery.restaurant.search;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.elasticsearch.annotations.Document;
import org.springframework.data.elasticsearch.annotations.Field;
import org.springframework.data.elasticsearch.annotations.FieldType;

import java.util.List;

@Document(indexName = "restaurants")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RestaurantSearchDocument {
    @Id
    private String restId;

    @Field(type = FieldType.Text)
    private String name;

    @Field(type = FieldType.Text)
    private String cuisine;

    @Field(type = FieldType.Keyword)
    private String cityId;

    private Double lat;
    private Double lng;
    private Double avgRating;
    private Integer prepTimeMins;
    private Boolean isOpen;

    @Field(type = FieldType.Text)
    private List<String> dishNames;
}
