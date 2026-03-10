package com.hameer.marketx.service;

import com.hameer.marketx.model.Wishlist;
import com.hameer.marketx.repository.WishlistRepository;
import com.hameer.marketx.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class WishlistService {
    @Autowired private WishlistRepository wishlistRepository;
    @Autowired private UserRepository userRepository;

    public Wishlist addToWishlist(Long userId, Long productId, String name, String image, Double price) {
        if (wishlistRepository.existsByUserIdAndProductId(userId, productId))
            throw new RuntimeException("Already in wishlist");
        Wishlist w = new Wishlist();
        w.setUser(userRepository.findById(userId).orElseThrow());
        w.setProductId(productId);
        w.setProductName(name);
        w.setProductImage(image);
        w.setProductPrice(price);
        return wishlistRepository.save(w);
    }

    public List<Wishlist> getUserWishlist(Long userId) {
        return wishlistRepository.findByUserId(userId);
    }

    @Transactional
    public void removeFromWishlist(Long userId, Long productId) {
        wishlistRepository.deleteByUserIdAndProductId(userId, productId);
    }

    public boolean isInWishlist(Long userId, Long productId) {
        return wishlistRepository.existsByUserIdAndProductId(userId, productId);
    }
}