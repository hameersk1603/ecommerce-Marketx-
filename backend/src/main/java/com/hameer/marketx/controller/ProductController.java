package com.hameer.marketx.controller;

import com.hameer.marketx.model.Product;
import com.hameer.marketx.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = "http://localhost:3000")
public class ProductController {
    @Autowired private ProductService productService;

    @GetMapping
    public ResponseEntity<?> getAll() { return ResponseEntity.ok(productService.getAll()); }

    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable Long id) {
        try { return ResponseEntity.ok(productService.getById(id)); }
        catch (Exception e) { return ResponseEntity.badRequest().body(Map.of("error", e.getMessage())); }
    }

    @GetMapping("/search")
    public ResponseEntity<?> search(@RequestParam String q) {
        return ResponseEntity.ok(productService.search(q));
    }

    @GetMapping("/category/{category}")
    public ResponseEntity<?> getByCategory(@PathVariable String category) {
        return ResponseEntity.ok(productService.getByCategory(category));
    }

    @GetMapping("/featured")
    public ResponseEntity<?> getFeatured() { return ResponseEntity.ok(productService.getFeatured()); }

    @GetMapping("/external/dummyjson")
    public ResponseEntity<?> getDummyJson() {
        try { return ResponseEntity.ok(productService.fetchFromDummyJson()); }
        catch (Exception e) { return ResponseEntity.badRequest().body(Map.of("error", e.getMessage())); }
    }

    @GetMapping("/external/fakestore")
    public ResponseEntity<?> getFakeStore() {
        try { return ResponseEntity.ok(productService.fetchFromFakeStore()); }
        catch (Exception e) { return ResponseEntity.badRequest().body(Map.of("error", e.getMessage())); }
    }

    @PostMapping("/sync/dummyjson")
    public ResponseEntity<?> syncDummyJson() {
        try { productService.syncDummyJson(); return ResponseEntity.ok(Map.of("message", "Synced DummyJSON!")); }
        catch (Exception e) { return ResponseEntity.badRequest().body(Map.of("error", e.getMessage())); }
    }

    @PostMapping("/sync/fakestore")
    public ResponseEntity<?> syncFakeStore() {
        try { productService.syncFakeStore(); return ResponseEntity.ok(Map.of("message", "Synced FakeStore!")); }
        catch (Exception e) { return ResponseEntity.badRequest().body(Map.of("error", e.getMessage())); }
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Product product) {
        try { return ResponseEntity.ok(productService.create(product)); }
        catch (Exception e) { return ResponseEntity.badRequest().body(Map.of("error", e.getMessage())); }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody Product product) {
        try { return ResponseEntity.ok(productService.update(id, product)); }
        catch (Exception e) { return ResponseEntity.badRequest().body(Map.of("error", e.getMessage())); }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        productService.delete(id);
        return ResponseEntity.ok(Map.of("message", "Deleted"));
    }
}