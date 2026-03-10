package com.hameer.marketx.controller;

import com.hameer.marketx.model.Coupon;
import com.hameer.marketx.service.CouponService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/coupons")
@CrossOrigin(origins = "http://localhost:3000")
public class CouponController {
    @Autowired private CouponService couponService;

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Coupon coupon) {
        try { return ResponseEntity.ok(couponService.createCoupon(coupon)); }
        catch (Exception e) { return ResponseEntity.badRequest().body(Map.of("error", e.getMessage())); }
    }

    @PostMapping("/validate")
    public ResponseEntity<?> validate(@RequestBody Map<String, Object> body) {
        try {
            String code = body.get("code").toString();
            Double amount = Double.valueOf(body.get("orderAmount").toString());
            return ResponseEntity.ok(couponService.validateCoupon(code, amount));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/use/{code}")
    public ResponseEntity<?> use(@PathVariable String code) {
        couponService.useCoupon(code);
        return ResponseEntity.ok(Map.of("message", "Coupon used"));
    }

    @GetMapping
    public ResponseEntity<?> getAll() { return ResponseEntity.ok(couponService.getAllCoupons()); }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        couponService.deleteCoupon(id);
        return ResponseEntity.ok(Map.of("message", "Deleted"));
    }
}