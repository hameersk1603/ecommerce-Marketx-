package com.hameer.marketx.service;

import com.hameer.marketx.model.*;
import com.hameer.marketx.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class OrderService {
    @Autowired private OrderRepository orderRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private ProductRepository productRepository;

    public Order createOrder(Long userId, List<Map<String, Object>> items, String address, String paymentMethod) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Order order = new Order();
        order.setUser(user);
        order.setShippingAddress(address);
        order.setPaymentMethod(paymentMethod != null ? paymentMethod : "COD");
        double total = 0;
        List<OrderItem> orderItems = new ArrayList<>();
        for (Map<String, Object> item : items) {
            OrderItem oi = new OrderItem();
            oi.setOrder(order);
            oi.setProductId(Long.valueOf(item.get("productId").toString()));
            oi.setProductName(item.get("productName").toString());
            oi.setProductImage(item.getOrDefault("productImage", "").toString());
            oi.setPrice(Double.valueOf(item.get("price").toString()));
            oi.setQuantity(Integer.valueOf(item.get("quantity").toString()));
            total += oi.getPrice() * oi.getQuantity();
            orderItems.add(oi);
        }
        order.setItems(orderItems);
        order.setTotalAmount(total);
        return orderRepository.save(order);
    }

    public List<Order> getUserOrders(Long userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public List<Order> getAllOrders() { return orderRepository.findAll(); }

    public Order updateStatus(Long id, String status) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        order.setStatus(status);
        order.setUpdatedAt(LocalDateTime.now());
        return orderRepository.save(order);
    }

    public Order getById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found"));
    }
}