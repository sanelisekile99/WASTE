import React, { useState, useEffect } from 'react';
import { productService } from '../services/ProductService';
import type { Product } from '../types/Product';
import './CustomerDashboard.css';

const CustomerDashboard: React.FC = () => {
  const [discountedProducts, setDiscountedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  useEffect(() => {
    loadDiscountedProducts();
    
    // Auto-refresh every minute to show updated discounts
    const interval = setInterval(loadDiscountedProducts, 60000);
    return () => clearInterval(interval);
  }, []);

  const loadDiscountedProducts = async () => {
    try {
      const products = await productService.getDiscountedProducts();
      setDiscountedProducts(products);
    } catch (error) {
      console.error('Error loading discounted products:', error);
    } finally {
      setLoading(false);
    }
  };

  const getUniqueCategories = () => {
    const categories = discountedProducts.map(product => product.category);
    return [...new Set(categories)];
  };

  const filteredProducts = discountedProducts.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const formatTimeLeft = (expiry: Date) => {
    const now = new Date();
    const timeLeft = new Date(expiry).getTime() - now.getTime();
    
    if (timeLeft <= 0) return 'Expired';
    
    const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
    const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
    
    if (days > 0) return `${days}d ${hours}h left`;
    if (hours > 0) return `${hours}h ${minutes}m left`;
    return `${minutes}m left`;
  };

  const getSavings = (original: number, current: number) => {
    return (original - current).toFixed(2);
  };

  const getSavingsPercentage = (original: number, current: number) => {
    return Math.round(((original - current) / original) * 100);
  };

  if (loading) return <div className="loading">Loading discounted products...</div>;

  return (
    <div className="customer-dashboard">
      <div className="dashboard-header">
        <h2>🔥 Hot Deals & Discounts</h2>
        <p className="subtitle">Limited time offers - grab them before they're gone!</p>
      </div>

      <div className="filters">
        <div className="search-filter">
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        <div className="category-filter">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="category-select"
          >
            <option value="">All Categories</option>
            {getUniqueCategories().map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="products-count">
        <p>{filteredProducts.length} discounted {filteredProducts.length === 1 ? 'product' : 'products'} available</p>
      </div>

      <div className="products-grid">
        {filteredProducts.map((product) => (
          <div key={product.id} className="product-card">
            <div className="discount-badge">
              -{getSavingsPercentage(product.originalPrice, product.currentPrice)}%
            </div>
            
            {product.imageUrl && (
              <img src={product.imageUrl} alt={product.name} className="product-image" />
            )}
            
            <div className="product-info">
              <h3>{product.name}</h3>
              <span className="category">{product.category}</span>
              <p className="description">{product.description}</p>
              
              <div className="price-section">
                <div className="price-info">
                  <span className="current-price">${product.currentPrice.toFixed(2)}</span>
                  <span className="original-price">${product.originalPrice.toFixed(2)}</span>
                </div>
                <div className="savings">
                  Save ${getSavings(product.originalPrice, product.currentPrice)}
                </div>
              </div>
              
              <div className="time-left">
                ⏰ {formatTimeLeft(product.discountExpiry!)}
              </div>
            </div>
            
            <div className="product-actions">
              <button className="btn-buy">
                Buy Now
              </button>
              <button className="btn-cart">
                Add to Cart
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredProducts.length === 0 && discountedProducts.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">🏷️</div>
          <h3>No Discounts Available</h3>
          <p>Check back later for amazing deals and discounts!</p>
        </div>
      )}

      {filteredProducts.length === 0 && discountedProducts.length > 0 && (
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <h3>No Products Found</h3>
          <p>Try adjusting your search or filter criteria.</p>
        </div>
      )}
    </div>
  );
};

export default CustomerDashboard;
