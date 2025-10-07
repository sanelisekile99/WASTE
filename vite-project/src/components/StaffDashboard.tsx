import React, { useState, useEffect } from 'react';
import { productService } from '../services/ProductService';
import type { Product } from '../types/Product';
import { useAuth } from '../contexts/AuthContext';
import './StaffDashboard.css';

const StaffDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    originalPrice: 0,
    category: '',
    imageUrl: ''
  });

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const allProducts = await productService.getProducts();
      setProducts(allProducts);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await productService.updateProduct(editingProduct.id, {
          ...formData,
          currentPrice: formData.originalPrice
        });
      } else {
        await productService.createProduct({
          ...formData,
          currentPrice: formData.originalPrice,
          isDiscounted: false,
          staffId: currentUser?.uid || '',
          status: 'active'
        });
      }
      
      resetForm();
      loadProducts();
    } catch (error) {
      console.error('Error saving product:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      originalPrice: 0,
      category: '',
      imageUrl: ''
    });
    setShowAddForm(false);
    setEditingProduct(null);
  };

  const handleEdit = (product: Product) => {
    setFormData({
      name: product.name,
      description: product.description,
      originalPrice: product.originalPrice,
      category: product.category,
      imageUrl: product.imageUrl || ''
    });
    setEditingProduct(product);
    setShowAddForm(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await productService.deleteProduct(id);
        loadProducts();
      } catch (error) {
        console.error('Error deleting product:', error);
      }
    }
  };

  const handleDiscount = async (product: Product) => {
    const discountInput = window.prompt('Enter discount percentage (0-100):');
    if (discountInput) {
      const discountPercentage = parseFloat(discountInput);
      if (discountPercentage > 0 && discountPercentage <= 100) {
        try {
          await productService.applyDiscount(product.id, discountPercentage);
          loadProducts();
        } catch (error) {
          console.error('Error applying discount:', error);
        }
      }
    }
  };

  const convertExpiredToDonable = async () => {
    try {
      await productService.convertToDonable();
      loadProducts();
      alert('Expired discounted products converted to donations!');
    } catch (error) {
      console.error('Error converting products:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return '#28a745';
      case 'discounted': return '#ffc107';
      case 'donated': return '#17a2b8';
      case 'sold': return '#6c757d';
      default: return '#6c757d';
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="staff-dashboard">
      <div className="dashboard-header">
        <h2>Staff Product Management</h2>
        <div className="header-actions">
          <button 
            onClick={() => setShowAddForm(!showAddForm)}
            className="btn-primary"
          >
            Add New Product
          </button>
          <button 
            onClick={convertExpiredToDonable}
            className="btn-secondary"
          >
            Convert Expired to Donations
          </button>
        </div>
      </div>

      {showAddForm && (
        <div className="product-form">
          <h3>{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <input
                type="text"
                placeholder="Product Name"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                required
              />
              <input
                type="text"
                placeholder="Category"
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value})}
                required
              />
            </div>
            <textarea
              placeholder="Description"
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              required
            />
            <div className="form-row">
              <input
                type="number"
                placeholder="Original Price"
                min="0"
                step="0.01"
                value={formData.originalPrice}
                onChange={(e) => setFormData({...formData, originalPrice: parseFloat(e.target.value)})}
                required
              />
              <input
                type="url"
                placeholder="Image URL (optional)"
                value={formData.imageUrl}
                onChange={(e) => setFormData({...formData, imageUrl: e.target.value})}
              />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn-primary">
                {editingProduct ? 'Update' : 'Add'} Product
              </button>
              <button type="button" onClick={resetForm} className="btn-secondary">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="products-grid">
        {products.map((product) => (
          <div key={product.id} className="product-card">
            {product.imageUrl && (
              <img src={product.imageUrl} alt={product.name} className="product-image" />
            )}
            <div className="product-info">
              <h3>{product.name}</h3>
              <p className="category">{product.category}</p>
              <p className="description">{product.description}</p>
              <div className="price-info">
                <span className="original-price">${product.originalPrice}</span>
                {product.isDiscounted && (
                  <span className="current-price">${product.currentPrice}</span>
                )}
              </div>
              <div className="status-badge" style={{backgroundColor: getStatusColor(product.status)}}>
                {product.status.toUpperCase()}
              </div>
              {product.discountExpiry && (
                <p className="discount-expiry">
                  Discount expires: {new Date(product.discountExpiry).toLocaleDateString()}
                </p>
              )}
            </div>
            <div className="product-actions">
              <button onClick={() => handleEdit(product)} className="btn-edit">
                Edit
              </button>
              <button onClick={() => handleDelete(product.id)} className="btn-delete">
                Delete
              </button>
              {product.status === 'active' && (
                <button onClick={() => handleDiscount(product)} className="btn-discount">
                  Apply Discount
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {products.length === 0 && (
        <div className="empty-state">
          <p>No products found. Add your first product to get started!</p>
        </div>
      )}
    </div>
  );
};

export default StaffDashboard;
