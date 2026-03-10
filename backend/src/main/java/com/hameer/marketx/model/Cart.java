package com.hameer.marketx.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "cart_items")
public class Cart {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    private Long productId;
    private String productName;
    private String productImage;
    private Double productPrice;
    private Integer quantity = 1;
    private LocalDateTime createdAt = LocalDateTime.now();
}