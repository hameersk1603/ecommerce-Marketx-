package com.hameer.marketx.service;

import com.hameer.marketx.model.Review;
import com.hameer.marketx.repository.ReviewRepository;
import com.hameer.marketx.repository.ProductRepository;
import com.hameer.marketx.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ReviewService {
    @Autowired private ReviewRepository reviewRepository;
    @Autowired private ProductRepository productRepository;
    @Autowired private UserRepository userRepository;

    public Review addReview(Long userId, Long productId, Integer rating, String comment) {
        if (reviewRepository.existsByUserIdAndProductId(userId, productId))
            throw new RuntimeException("Already reviewed this product");
        Review review = new Review();
        review.setUser(userRepository.findById(userId).orElseThrow());
        review.setProductId(productId);
        review.setRating(rating);
        review.setComment(comment);
        Review saved = reviewRepository.save(review);
        updateProductRating(productId);
        return saved;
    }

    public List<Review> getProductReviews(Long productId) {
        return reviewRepository.findByProductIdOrderByCreatedAtDesc(productId);
    }

    private void updateProductRating(Long productId) {
        List<Review> reviews = reviewRepository.findByProductIdOrderByCreatedAtDesc(productId);
        double avg = reviews.stream().mapToInt(Review::getRating).average().orElse(0);
        productRepository.findById(productId).ifPresent(p -> {
            p.setRating(avg);
            p.setReviewCount(reviews.size());
            productRepository.save(p);
        });
    }
}