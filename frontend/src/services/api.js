import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:8081/api' });

// Auth
export const register = (data) => API.post('/auth/register', data);
export const login = (data) => API.post('/auth/login', data);
export const updateProfile = (id, data) => API.put(`/auth/profile/${id}`, data);

// Products
export const getProducts = () => API.get('/products');
export const getProduct = (id) => API.get(`/products/${id}`);
export const searchProducts = (q) => API.get(`/products/search?q=${q}`);
export const getByCategory = (cat) => API.get(`/products/category/${cat}`);
export const getFeatured = () => API.get('/products/featured');
export const createProduct = (data) => API.post('/products', data);
export const updateProduct = (id, data) => API.put(`/products/${id}`, data);
export const deleteProduct = (id) => API.delete(`/products/${id}`);
export const syncDummyJson = () => API.post('/products/sync/dummyjson');
export const syncFakeStore = () => API.post('/products/sync/fakestore');

// Cart
export const getCart = (userId) => API.get(`/cart/user/${userId}`);
export const addToCart = (data) => API.post('/cart', data);
export const updateCartQty = (cartItemId, quantity) => API.put(`/cart/${cartItemId}`, { quantity });
export const removeFromCart = (userId, productId) => API.delete(`/cart/remove?userId=${userId}&productId=${productId}`);
export const clearCart = (userId) => API.delete(`/cart/clear/${userId}`);

// Wishlist
export const getWishlist = (userId) => API.get(`/wishlist/user/${userId}`);
export const addToWishlist = (data) => API.post('/wishlist', data);
export const removeFromWishlist = (userId, productId) => API.delete(`/wishlist/remove?userId=${userId}&productId=${productId}`);
export const checkWishlist = (userId, productId) => API.get(`/wishlist/check?userId=${userId}&productId=${productId}`);

// Orders
export const createOrder = (data) => API.post('/orders', data);
export const getUserOrders = (userId) => API.get(`/orders/user/${userId}`);
export const getAllOrders = () => API.get('/orders');
export const updateOrderStatus = (id, status) => API.put(`/orders/${id}/status`, { status });

// Reviews
export const getReviews = (productId) => API.get(`/reviews/product/${productId}`);
export const addReview = (data) => API.post('/reviews', data);

// Coupons
export const validateCoupon = (data) => API.post('/coupons/validate', data);
export const getAllCoupons = () => API.get('/coupons');
export const createCoupon = (data) => API.post('/coupons', data);
export const deleteCoupon = (id) => API.delete(`/coupons/${id}`);

// Admin
export const getAdminStats = () => API.get('/admin/stats');
export const getAllUsers = () => API.get('/auth/users');
export const deleteUser = (id) => API.delete(`/auth/users/${id}`);