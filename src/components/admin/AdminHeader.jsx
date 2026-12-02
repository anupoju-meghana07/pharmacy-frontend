import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getStoredUser } from '../../services/authService';
import { getAlerts } from '../../services/api';
import { Menu, Bell, Receipt, LogOut, Clock, Store } from 'lucide-react';

export default function AdminHeader({ setIsSidebarOpen }) {
  const user = getStoredUser();
  const [activeAlertsCount, setActiveAlertsCount] = useState(0);
  const [currentTime, setCurrentTime] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateClock();
    const interval = setInterval(updateClock, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    getAlerts({ is_resolved: false, page_size: 1 })
      .then((res) => setActiveAlertsCount(res.total || 0))
      .catch(() => {});
  }, [location.pathname]);

  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/admin') return 'Executive Inventory Dashboard';
    if (path.startsWith('/admin/sales')) return 'POS Billing & Online Orders';
    if (path.startsWith('/admin/medicines')) return 'Medicine Catalog';
    if (path.startsWith('/admin/batches')) return 'Batch-Level Inventory';
    if (path.startsWith('/admin/purchases')) return 'Purchase Records & Stock In';
    if (path.startsWith('/admin/suppliers')) return 'Supplier Directory';
    if (path.startsWith('/admin/alerts/expiry')) return 'Expiry Date Alerts & Quarantine';
    if (path.startsWith('/admin/alerts/low-stock')) return 'Low-Stock & Reorder Alerts';
    if (path.startsWith('/admin/reports')) return 'Sales & Inventory Analytics';
    if (path.startsWith('/admin/users')) return 'Users & Customer Directory';
    return 'Admin Control Desk';
  };

  return (
    <header className="admin-header">
      <div className="admin-header-left">
        <button
          onClick={() => setIsSidebarOpen(true)}
          className="admin-menu-btn"
        >
          <Menu size={20} />
        </button>
        <div>
          <h2 className="admin-header-title">{getPageTitle()}</h2>
          <div className="admin-header-sub">
            <span>Exclusive Admin Desk ({user?.email})</span>
            <span>•</span>
            <span className="admin-header-clock">
              <Clock size={12} className="admin-text-light" />
              <span>{currentTime}</span>
            </span>
          </div>
        </div>
      </div>

      <div className="admin-header-actions">
        <button
          onClick={() => navigate('/medicines')}
          className="admin-header-store-btn"
        >
          <Store size={14} />
          <span>Storefront</span>
        </button>

        {location.pathname !== '/admin/sales' && (
          <button
            onClick={() => navigate('/admin/sales')}
            className="admin-header-pos-btn"
          >
            <Receipt size={14} />
            <span>New POS Sale</span>
          </button>
        )}

        <button
          onClick={() => navigate('/admin/alerts/expiry')}
          title="Active Inventory Alerts"
          className="admin-bell-btn"
        >
          <Bell size={20} />
          {activeAlertsCount > 0 && (
            <span className="admin-bell-count">
              {activeAlertsCount > 9 ? '9+' : activeAlertsCount}
            </span>
          )}
        </button>

        <div className="admin-header-profile">
          <div className="admin-header-profile-text">
            <div className="admin-header-profile-name">
              {user?.full_name || user?.name || 'Meghana'}
            </div>
            <div className="admin-header-profile-role">Admin</div>
          </div>
          <div className="admin-header-avatar">
            {user?.name?.charAt(0) || 'M'}
          </div>
          <button
            onClick={() => navigate('/logout')}
            title="Sign out"
            className="admin-header-logout"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </header>
  );
}
