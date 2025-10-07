import React, { useState, useEffect } from 'react';
import { productService } from '../services/ProductService';
import type { Product, Donation } from '../types/Product';
import { useAuth } from '../contexts/AuthContext';
import './CharityDashboard.css';

const CharityDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const [availableDonations, setAvailableDonations] = useState<Product[]>([]);
  const [myDonations, setMyDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'available' | 'requested'>('available');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [available, requested] = await Promise.all([
        productService.getAvailableDonations(),
        currentUser ? productService.getCharityDonations(currentUser.uid) : Promise.resolve([])
      ]);
      
      setAvailableDonations(available);
      setMyDonations(requested);
    } catch (error) {
      console.error('Error loading donations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestDonation = async (productId: string) => {
    if (!currentUser) return;
    
    try {
      await productService.requestDonation(productId, currentUser.uid);
      await loadData(); // Refresh the data
      alert('Donation request submitted successfully!');
    } catch (error) {
      console.error('Error requesting donation:', error);
      alert('Error submitting donation request. Please try again.');
    }
  };

  const getTimeSinceExpiry = (expiry: Date) => {
    const now = new Date();
    const timeDiff = now.getTime() - new Date(expiry).getTime();
    const daysDiff = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
    
    if (daysDiff === 0) return 'Today';
    if (daysDiff === 1) return '1 day ago';
    return `${daysDiff} days ago`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return '#ffc107';
      case 'accepted': return '#28a745';
      case 'collected': return '#6c757d';
      default: return '#6c757d';
    }
  };

  if (loading) return <div className="loading">Loading donations...</div>;

  return (
    <div className="charity-dashboard">
      <div className="dashboard-header">
        <h2>🤝 Charity Dashboard</h2>
        <p className="subtitle">Help reduce waste by claiming donated products</p>
      </div>

      <div className="tab-navigation">
        <button
          className={`tab-button ${activeTab === 'available' ? 'active' : ''}`}
          onClick={() => setActiveTab('available')}
        >
          Available Donations ({availableDonations.length})
        </button>
        <button
          className={`tab-button ${activeTab === 'requested' ? 'active' : ''}`}
          onClick={() => setActiveTab('requested')}
        >
          My Requests ({myDonations.length})
        </button>
      </div>

      {activeTab === 'available' && (
        <div className="available-donations">
          <div className="section-header">
            <h3>📦 Available for Donation</h3>
            <p>These products had discounts that expired and are now available for donation</p>
          </div>

          <div className="products-grid">
            {availableDonations.map((product) => (
              <div key={product.id} className="donation-card">
                <div className="donation-badge">
                  FREE
                </div>
                
                {product.imageUrl && (
                  <img src={product.imageUrl} alt={product.name} className="product-image" />
                )}
                
                <div className="product-info">
                  <h4>{product.name}</h4>
                  <span className="category">{product.category}</span>
                  <p className="description">{product.description}</p>
                  
                  <div className="value-info">
                    <div className="original-value">
                      Original Value: <span>${product.originalPrice.toFixed(2)}</span>
                    </div>
                    <div className="discount-info">
                      Was {product.discountPercentage}% off: <span>${product.currentPrice.toFixed(2)}</span>
                    </div>
                  </div>
                  
                  <div className="expiry-info">
                    Discount expired: {getTimeSinceExpiry(product.discountExpiry!)}
                  </div>
                </div>
                
                <div className="donation-actions">
                  <button 
                    onClick={() => handleRequestDonation(product.id)}
                    className="btn-request"
                  >
                    Request Donation
                  </button>
                </div>
              </div>
            ))}
          </div>

          {availableDonations.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">📭</div>
              <h3>No Donations Available</h3>
              <p>Check back later for new donation opportunities!</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'requested' && (
        <div className="requested-donations">
          <div className="section-header">
            <h3>📋 My Donation Requests</h3>
            <p>Track the status of your donation requests</p>
          </div>

          <div className="requests-list">
            {myDonations.map((donation) => (
              <div key={donation.id} className="request-card">
                <div className="request-info">
                  <h4>Donation Request #{donation.id.slice(-8)}</h4>
                  <p className="request-date">
                    Requested: {new Date(donation.donatedAt).toLocaleDateString()}
                  </p>
                  <div className="status-badge" style={{backgroundColor: getStatusColor(donation.status)}}>
                    {donation.status.toUpperCase()}
                  </div>
                </div>
                
                {donation.product && (
                  <div className="product-summary">
                    <h5>{donation.product.name}</h5>
                    <p>{donation.product.category}</p>
                    <span className="value">Value: ${donation.product.originalPrice.toFixed(2)}</span>
                  </div>
                )}
              </div>
            ))}
          </div>

          {myDonations.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">📝</div>
              <h3>No Requests Yet</h3>
              <p>Start by requesting available donations from the Available tab!</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CharityDashboard;
