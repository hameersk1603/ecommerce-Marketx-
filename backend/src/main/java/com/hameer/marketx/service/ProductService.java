package com.hameer.marketx.service;

import com.hameer.marketx.model.Product;
import com.hameer.marketx.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import java.util.*;

@Service
public class ProductService {
    @Autowired private ProductRepository productRepository;

    public Product create(Product product) {
        product.setSource("manual");
        return productRepository.save(product);
    }

    public Product update(Long id, Product updated) {
        Product p = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        if (updated.getName() != null) p.setName(updated.getName());
        if (updated.getDescription() != null) p.setDescription(updated.getDescription());
        if (updated.getPrice() != null) p.setPrice(updated.getPrice());
        if (updated.getOriginalPrice() != null) p.setOriginalPrice(updated.getOriginalPrice());
        if (updated.getCategory() != null) p.setCategory(updated.getCategory());
        if (updated.getBrand() != null) p.setBrand(updated.getBrand());
        if (updated.getImage() != null) p.setImage(updated.getImage());
        if (updated.getStock() != null) p.setStock(updated.getStock());
        if (updated.getFeatured() != null) p.setFeatured(updated.getFeatured());
        return productRepository.save(p);
    }

    public void delete(Long id) { productRepository.deleteById(id); }

    public Product getById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));
    }

    public List<Product> getAll() { return productRepository.findAll(); }

    public List<Product> search(String query) {
        return productRepository
                .findByNameContainingIgnoreCaseOrDescriptionContainingIgnoreCase(query, query);
    }

    public List<Product> getByCategory(String category) {
        return productRepository.findByCategoryIgnoreCase(category);
    }

    public List<Product> getFeatured() { return productRepository.findByFeaturedTrue(); }

    public List<Map<String, Object>> fetchFromDummyJson() {
        RestTemplate rt = new RestTemplate();
        Map res = rt.getForObject("https://dummyjson.com/products?limit=100", Map.class);
        return (List<Map<String, Object>>) res.get("products");
    }

    public List<Map<String, Object>> fetchFromFakeStore() {
        RestTemplate rt = new RestTemplate();
        return Arrays.asList(rt.getForObject("https://fakestoreapi.com/products", Map[].class));
    }

    public void syncDummyJson() {
        List<Map<String, Object>> products = fetchFromDummyJson();
        for (Map<String, Object> p : products) {
            Product product = new Product();
            product.setName(p.get("title").toString());
            product.setDescription(p.get("description").toString());
            product.setPrice(Double.valueOf(p.get("price").toString()));
            product.setCategory(p.get("category").toString());
            product.setBrand(p.getOrDefault("brand", "Generic").toString());
            product.setImage(p.get("thumbnail").toString());
            product.setStock(Integer.valueOf(p.get("stock").toString()));
            product.setRating(Double.valueOf(p.get("rating").toString()));
            product.setSource("dummyjson");
            productRepository.save(product);
        }
    }

    public void syncFakeStore() {
        List<Map<String, Object>> products = fetchFromFakeStore();
        for (Map<String, Object> p : products) {
            Product product = new Product();
            product.setName(p.get("title").toString());
            product.setDescription(p.get("description").toString());
            product.setPrice(Double.valueOf(p.get("price").toString()));
            product.setCategory(p.get("category").toString());
            product.setImage(p.get("image").toString());
            product.setStock(50);
            Map<String, Object> rating = (Map<String, Object>) p.get("rating");
            if (rating != null)
                product.setRating(Double.valueOf(rating.get("rate").toString()));
            product.setSource("fakestore");
            productRepository.save(product);
        }
    }
}