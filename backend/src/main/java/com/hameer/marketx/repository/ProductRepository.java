package com.hameer.marketx.repository;

import com.hameer.marketx.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByCategoryIgnoreCase(String category);
    List<Product> findByNameContainingIgnoreCaseOrDescriptionContainingIgnoreCase(String name, String desc);
    List<Product> findByFeaturedTrue();
    List<Product> findBySource(String source);
    List<Product> findByBrandIgnoreCase(String brand);
}