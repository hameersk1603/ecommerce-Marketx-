package com.hameer.marketx.controller;

import com.hameer.marketx.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:3000")
public class AdminController {
    @Autowired private UserRepository userRepository;
    @Autowired private ProductRepository productRepository;
    @Autowired private OrderRepository orderRepository;
    @Autowired private ReviewRepository reviewRepository;

    @GetMapping("/stats")
    public ResponseEntity<?> getStats() {
        long totalUsers = userRepository.count();
        long totalProducts = productRepository.count();
        long totalOrders = orderRepository.count();
        long totalReviews = reviewRepository.count();

        double totalRevenue = orderRepository.findAll().stream()
                .filter(o -> !o.getStatus().equals("CANCELLED"))
                .mapToDouble(o -> o.getTotalAmount() != null ? o.getTotalAmount() : 0)
                .sum();

        long pendingOrders = orderRepository.findAll().stream()
                .filter(o -> o.getStatus().equals("PENDING")).count();

        long deliveredOrders = orderRepository.findAll().stream()
                .filter(o -> o.getStatus().equals("DELIVERED")).count();

        return ResponseEntity.ok(Map.of(
                "totalUsers", totalUsers,
                "totalProducts", totalProducts,
                "totalOrders", totalOrders,
                "totalReviews", totalReviews,
                "totalRevenue", totalRevenue,
                "pendingOrders", pendingOrders,
                "deliveredOrders", deliveredOrders
        ));
    }
}