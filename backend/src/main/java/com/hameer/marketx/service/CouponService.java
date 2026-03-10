package com.hameer.marketx.service;

import com.hameer.marketx.model.Coupon;
import com.hameer.marketx.repository.CouponRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;

@Service
public class CouponService {
    @Autowired private CouponRepository couponRepository;

    public Coupon createCoupon(Coupon coupon) {
        if (couponRepository.existsByCode(coupon.getCode()))
            throw new RuntimeException("Coupon code already exists");
        return couponRepository.save(coupon);
    }

    public Map<String, Object> validateCoupon(String code, Double orderAmount) {
        Coupon coupon = couponRepository.findByCode(code)
                .orElseThrow(() -> new RuntimeException("Invalid coupon code"));
        if (!coupon.getActive())
            throw new RuntimeException("Coupon is inactive");
        if (coupon.getUsedCount() >= coupon.getMaxUses())
            throw new RuntimeException("Coupon usage limit reached");
        if (orderAmount < coupon.getMinOrderAmount())
            throw new RuntimeException("Minimum order amount is ₹" + coupon.getMinOrderAmount());

        double discount = 0;
        if (coupon.getDiscountPercent() != null)
            discount = orderAmount * coupon.getDiscountPercent() / 100;
        else if (coupon.getDiscountAmount() != null)
            discount = coupon.getDiscountAmount();

        double finalAmount = orderAmount - discount;
        return Map.of(
                "valid", true,
                "discount", discount,
                "finalAmount", finalAmount,
                "couponCode", code
        );
    }

    public void useCoupon(String code) {
        couponRepository.findByCode(code).ifPresent(c -> {
            c.setUsedCount(c.getUsedCount() + 1);
            couponRepository.save(c);
        });
    }

    public List<Coupon> getAllCoupons() {
        return couponRepository.findAll();
    }

    public void deleteCoupon(Long id) {
        couponRepository.deleteById(id);
    }
}