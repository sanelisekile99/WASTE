import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import StaffDashboard from './StaffDashboard';
import CustomerDashboard from './CustomerDashboard';
import CharityDashboard from './CharityDashboard';
import './Dashboard.css';

const Dashboard: React.FC = () => {
  const { userData, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  if (!userData) return <div className="loading">Loading...</div>;

  const renderDashboard = () => {
    switch (userData.role) {
      case 'staff':
        return <StaffDashboard />;
      case 'customer':
        return <CustomerDashboard />;
      case 'charity':
        return <CharityDashboard />;
      default:
        return <div>Invalid user role</div>;
    }
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>Welcome, {userData.displayName || userData.email}!</h2>
        <div className="user-info">
          <span className="role-badge">{userData.role.toUpperCase()}</span>
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </div>
      
      <div className="dashboard-content">
        {renderDashboard()}
      </div>
    </div>
  );
};

export default Dashboard;
