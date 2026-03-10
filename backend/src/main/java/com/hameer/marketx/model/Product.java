package com.hameer.marketx.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "products")
public class Product {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
    @Column(columnDefinition = "TEXT")
    private String description;
    private Double price;
    private Double originalPrice;
    private String category;
    private String brand;
    private String image;
    private Integer stock = 0;
    private Double rating = 0.0;
    private Integer reviewCount = 0;
    private Boolean featured = false;
    private String source = "manual";
    private LocalDateTime createdAt = LocalDateTime.now();
}