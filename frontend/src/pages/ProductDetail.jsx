import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { getProduct, addToCart, addToWishlist, getReviews, addReview } from '../services/api';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [toast, setToast] = useState('');
  const [loading, setLoading] = useState(true);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [activeImg, setActiveImg] = useState(0);

  useEffect(() => { loadProduct(); }, [id]);

  const loadProduct = async () => {
    try {
      const [prodRes, revRes] = await Promise.all([getProduct(id), getReviews(id)]);
      setProduct(prodRes.data);
      setReviews(revRes.data);
    } catch (e) {}
    finally { setLoading(false); }
  };

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2500); };

  const handleAddToCart = async () => {
    try {
      await addToCart({ userId: user.id, productId: product.id, productName: product.name, productImage: product.image, productPrice: product.price, quantity });
      showToast('✅ Added to cart!');
    } catch (e) { showToast('❌ Failed'); }
  };

  const handleWishlist = async () => {
    try {
      await addToWishlist({ userId: user.id, productId: product.id, productName: product.name, productImage: product.image, productPrice: product.price });
      showToast('❤️ Added to wishlist!');
    } catch (e) { showToast('Already in wishlist'); }
  };

  const handleBuyNow = async () => {
    await handleAddToCart();
    navigate('/cart');
  };

  const handleReview = async () => {
    if (!reviewForm.comment.trim()) { showToast('Please write a comment'); return; }
    setSubmittingReview(true);
    try {
      await addReview({ userId: user.id, productId: product.id, rating: reviewForm.rating, comment: reviewForm.comment });
      showToast('⭐ Review submitted!');
      setReviewForm({ rating: 5, comment: '' });
      loadProduct();
    } catch (e) { showToast(e.response?.data?.error || 'Failed'); }
    finally { setSubmittingReview(false); }
  };

  const renderStars = (rating, interactive = false) => {
    return [1,2,3,4,5].map(i => (
      <span key={i}
        style={{ color: i <= rating ? '#fbbf24' : '#e2e8f0', fontSize: interactive ? '24px' : '14px', cursor: interactive ? 'pointer' : 'default' }}
        onClick={() => interactive && setReviewForm({ ...reviewForm, rating: i })}>★</span>
    ));
  };

  if (loading) return <div style={s.page}><Navbar /><div style={s.loadingWrap}><div style={s.spinner} /></div></div>;
  if (!product) return <div style={s.page}><Navbar /><div style={s.empty}>Product not found</div></div>;

  const discount = product.originalPrice && product.originalPrice > product.price
    ? Math.round((1 - product.price / product.originalPrice) * 100) : 0;

  return (
    <div style={s.page}>
      <Navbar />
      <div style={s.container}>
        {/* Breadcrumb */}
        <div style={s.breadcrumb}>
          <span style={s.breadLink} onClick={() => navigate('/')}>Home</span>
          <span style={s.breadSep}> / </span>
          <span style={s.breadLink} onClick={() => navigate(`/search?category=${product.category}`)}>{product.category}</span>
          <span style={s.breadSep}> / </span>
          <span style={s.breadCurrent}>{product.name}</span>
        </div>

        {/* Main Product */}
        <div style={s.productMain}>
          {/* Images */}
          <div style={s.imageSection}>
            <div style={s.mainImgWrap}>
              <img src={product.image} alt={product.name} style={s.mainImg}
                onError={e => e.target.src='https://via.placeholder.com/400'} />
              {discount > 0 && <div style={s.discountBadge}>-{discount}% OFF</div>}
            </div>
          </div>

          {/* Info */}
          <div style={s.infoSection}>
            <div style={s.productCategory}>{product.category}</div>
            <h1 style={s.productName}>{product.name}</h1>
            {product.brand && <div style={s.brand}>by <span style={s.brandName}>{product.brand}</span></div>}

            {/* Rating */}
            <div style={s.ratingRow}>
              <div style={s.stars}>{renderStars(product.rating || 0)}</div>
              <span style={s.ratingNum}>{product.rating?.toFixed(1) || '0.0'}</span>
              <span style={s.reviewCount}>({reviews.length} reviews)</span>
            </div>

            {/* Price */}
            <div style={s.priceSection}>
              <div style={s.price}>₹{product.price?.toFixed(2)}</div>
              {product.originalPrice && product.originalPrice > product.price && (
                <>
                  <div style={s.originalPrice}>₹{product.originalPrice?.toFixed(2)}</div>
                  <div style={s.saveBadge}>Save {discount}%</div>
                </>
              )}
            </div>

            {/* Stock */}
            <div style={s.stockRow}>
              {product.stock > 0
                ? <span style={s.inStock}>✅ In Stock ({product.stock} available)</span>
                : <span style={s.outStock}>❌ Out of Stock</span>}
            </div>

            {/* Description */}
            <div style={s.description}>{product.description}</div>

            {/* Quantity */}
            <div style={s.quantityRow}>
              <span style={s.qtyLabel}>Quantity:</span>
              <div style={s.qtyControl}>
                <button style={s.qtyBtn} onClick={() => setQuantity(Math.max(1, quantity - 1))}>−</button>
                <span style={s.qtyNum}>{quantity}</span>
                <button style={s.qtyBtn} onClick={() => setQuantity(Math.min(product.stock || 99, quantity + 1))}>+</button>
              </div>
            </div>

            {/* Actions */}
            <div style={s.actionButtons}>
              <button style={s.buyNowBtn} onClick={handleBuyNow}>⚡ Buy Now</button>
              <button style={s.addCartBtn} onClick={handleAddToCart}>🛒 Add to Cart</button>
              <button style={s.wishlistBtn} onClick={handleWishlist}>❤️</button>
            </div>

            {/* Features */}
            <div style={s.features}>
              {['🚚 Free Delivery', '↩️ Easy Returns', '✅ Genuine Product', '🔒 Secure Payment'].map((f, i) => (
                <div key={i} style={s.feature}>{f}</div>
              ))}
            </div>
          </div>
        </div>

        {/* Reviews */}
        <div style={s.reviewsSection}>
          <h2 style={s.reviewsTitle}>⭐ Customer Reviews</h2>

          {/* Add Review */}
          <div style={s.addReview}>
            <h3 style={s.addReviewTitle}>Write a Review</h3>
            <div style={s.starsInput}>
              <span style={s.ratingLabel}>Your Rating:</span>
              {renderStars(reviewForm.rating, true)}
            </div>
            <textarea style={s.reviewTextarea}
              placeholder="Share your experience with this product..."
              value={reviewForm.comment}
              onChange={e => setReviewForm({ ...reviewForm, comment: e.target.value })}
              rows={3} />
            <button style={s.submitReviewBtn} onClick={handleReview} disabled={submittingReview}>
              {submittingReview ? '⏳ Submitting...' : '📝 Submit Review'}
            </button>
          </div>

          {/* Review List */}
          <div style={s.reviewList}>
            {reviews.length === 0
              ? <div style={s.noReviews}>No reviews yet. Be the first to review!</div>
              : reviews.map((r, i) => (
                <div key={i} style={s.reviewCard}>
                  <div style={s.reviewHeader}>
                    <div style={s.reviewAvatar}>{r.user?.name?.charAt(0).toUpperCase()}</div>
                    <div>
                      <div style={s.reviewerName}>{r.user?.name}</div>
                      <div style={s.reviewStars}>{renderStars(r.rating)}</div>
                    </div>
                    <div style={s.reviewDate}>{new Date(r.createdAt).toLocaleDateString()}</div>
                  </div>
                  <div style={s.reviewComment}>{r.comment}</div>
                </div>
              ))}
          </div>
        </div>
      </div>
      {toast && <div style={s.toast}>{toast}</div>}
    </div>
  );
}

const s = {
  page: { minHeight: '100vh', background: '#f8fafc' },
  container: { maxWidth: '1280px', margin: '0 auto', padding: '24px' },
  loadingWrap: { display: 'flex', justifyContent: 'center', padding: '80px' },
  spinner: { width: '40px', height: '40px', border: '3px solid #e2e8f0', borderTop: '3px solid #6366f1', borderRadius: '50%', animation: 'spin 0.8s linear infinite' },
  empty: { textAlign: 'center', padding: '80px', color: '#64748b' },
  breadcrumb: { display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '24px', fontSize: '13px' },
  breadLink: { color: '#6366f1', cursor: 'pointer', fontWeight: '500' },
  breadSep: { color: '#94a3b8' },
  breadCurrent: { color: '#64748b' },
  productMain: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', background: 'white', borderRadius: '20px', padding: '32px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', marginBottom: '32px' },
  imageSection: { display: 'flex', flexDirection: 'column', gap: '12px' },
  mainImgWrap: { position: 'relative', background: '#f8fafc', borderRadius: '16px', padding: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '380px' },
  mainImg: { maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' },
  discountBadge: { position: 'absolute', top: '16px', left: '16px', background: '#ef4444', color: 'white', padding: '6px 12px', borderRadius: '8px', fontSize: '13px', fontWeight: '700' },
  infoSection: { display: 'flex', flexDirection: 'column', gap: '16px' },
  productCategory: { fontSize: '12px', color: '#6366f1', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' },
  productName: { fontSize: '26px', fontWeight: '800', color: '#0f172a', lineHeight: '1.3' },
  brand: { fontSize: '14px', color: '#64748b' },
  brandName: { color: '#6366f1', fontWeight: '600' },
  ratingRow: { display: 'flex', alignItems: 'center', gap: '8px' },
  stars: { display: 'flex' },
  ratingNum: { fontSize: '16px', fontWeight: '700', color: '#0f172a' },
  reviewCount: { fontSize: '14px', color: '#64748b' },
  priceSection: { display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', background: '#f8fafc', borderRadius: '12px' },
  price: { fontSize: '32px', fontWeight: '800', color: '#0f172a' },
  originalPrice: { fontSize: '18px', color: '#94a3b8', textDecoration: 'line-through' },
  saveBadge: { background: 'rgba(16,185,129,0.1)', color: '#10b981', padding: '4px 10px', borderRadius: '8px', fontSize: '13px', fontWeight: '600' },
  stockRow: { fontSize: '14px' },
  inStock: { color: '#10b981', fontWeight: '600' },
  outStock: { color: '#ef4444', fontWeight: '600' },
  description: { fontSize: '14px', color: '#64748b', lineHeight: '1.7', padding: '16px', background: '#f8fafc', borderRadius: '12px' },
  quantityRow: { display: 'flex', alignItems: 'center', gap: '16px' },
  qtyLabel: { fontSize: '14px', fontWeight: '600', color: '#374151' },
  qtyControl: { display: 'flex', alignItems: 'center', gap: '0', border: '2px solid #e2e8f0', borderRadius: '10px', overflow: 'hidden' },
  qtyBtn: { padding: '8px 16px', background: '#f1f5f9', border: 'none', cursor: 'pointer', fontSize: '18px', fontWeight: '600', color: '#374151' },
  qtyNum: { padding: '8px 20px', fontSize: '16px', fontWeight: '700', color: '#0f172a' },
  actionButtons: { display: 'flex', gap: '10px' },
  buyNowBtn: { flex: 1, padding: '14px', background: 'linear-gradient(135deg, #f59e0b, #ef4444)', color: 'white', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '700', cursor: 'pointer' },
  addCartBtn: { flex: 1, padding: '14px', background: 'linear-gradient(135deg, #6366f1, #4f46e5)', color: 'white', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '700', cursor: 'pointer' },
  wishlistBtn: { padding: '14px 18px', background: 'white', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '20px', cursor: 'pointer' },
  features: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' },
  feature: { padding: '10px', background: '#f8fafc', borderRadius: '8px', fontSize: '13px', fontWeight: '500', color: '#374151', textAlign: 'center' },
  reviewsSection: { background: 'white', borderRadius: '20px', padding: '32px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  reviewsTitle: { fontSize: '22px', fontWeight: '700', color: '#0f172a', marginBottom: '24px' },
  addReview: { background: '#f8fafc', borderRadius: '16px', padding: '24px', marginBottom: '32px' },
  addReviewTitle: { fontSize: '16px', fontWeight: '700', color: '#0f172a', marginBottom: '16px' },
  starsInput: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' },
  ratingLabel: { fontSize: '14px', fontWeight: '600', color: '#374151' },
  reviewTextarea: { width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '10px', fontSize: '14px', outline: 'none', resize: 'vertical', fontFamily: 'Inter, sans-serif', marginBottom: '12px' },
  submitReviewBtn: { padding: '10px 24px', background: 'linear-gradient(135deg, #6366f1, #4f46e5)', color: 'white', border: 'none', borderRadius: '10px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
  reviewList: { display: 'flex', flexDirection: 'column', gap: '16px' },
  noReviews: { textAlign: 'center', padding: '40px', color: '#94a3b8', fontSize: '15px' },
  reviewCard: { padding: '20px', border: '1px solid #e2e8f0', borderRadius: '12px' },
  reviewHeader: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' },
  reviewAvatar: { width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, #6366f1, #a855f7)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '16px', flexShrink: 0 },
  reviewerName: { fontWeight: '600', fontSize: '14px', color: '#0f172a' },
  reviewStars: { display: 'flex', marginTop: '2px' },
  reviewDate: { marginLeft: 'auto', fontSize: '12px', color: '#94a3b8' },
  reviewComment: { fontSize: '14px', color: '#64748b', lineHeight: '1.6' },
  toast: { position: 'fixed', bottom: '24px', right: '24px', background: '#0f172a', color: 'white', padding: '12px 20px', borderRadius: '12px', fontSize: '14px', fontWeight: '500', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', zIndex: 9999 },
};