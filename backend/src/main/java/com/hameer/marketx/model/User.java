package com.hameer.marketx.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
    @Column(unique = true, nullable = false)
    private String email;
    @com.fasterxml.jackson.annotation.JsonIgnore
    private String password;
    private String phone;
    private String address;
    private String avatar;
    private String role = "USER";
    private LocalDateTime createdAt = LocalDateTime.now();
}