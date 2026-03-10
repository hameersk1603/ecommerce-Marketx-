package com.hameer.marketx.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "coupons")
public class Coupon {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String code;

    private Double discountPercent;
    private Double discountAmount;
    private Double minOrderAmount = 0.0;
    private Integer maxUses = 100;
    private Integer usedCount = 0;
    private Boolean active = true;
    private LocalDateTime expiresAt;
    private LocalDateTime createdAt = LocalDateTime.now();
}