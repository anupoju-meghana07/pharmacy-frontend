import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { getStoredUser } from '../../services/authService';
import {
  LayoutDashboard,
  Pill,
  Boxes,
  Truck,
  ShoppingCart,
  Receipt,
  CalendarClock,
  AlertTriangle,
  BarChart3,
  Users,
  LogOut,
  Store
} from 'lucide-react';

export default function AdminSidebar({ isOpen, setIsOpen }) {
  const navigate = useNavigate();
  const user = getStoredUser();

  const navItems = [
    { label: 'Dashboard', path: '/admin', icon: LayoutDashboard, end: true },
    { label: 'POS Billing & Sales', path: '/admin/sales', icon: Receipt },
    { label: 'Medicines', path: '/admin/medicines', icon: Pill },
    { label: 'Batch Inventory', path: '/admin/batches', icon: Boxes },
    { label: 'Purchases & Stock In', path: '/admin/purchases', icon: ShoppingCart },
    { label: 'Suppliers', path: '/admin/suppliers', icon: Truck },
    { label: 'Expiry Alerts', path: '/admin/alerts/expiry', icon: CalendarClock },
    { label: 'Low-Stock Alerts', path: '/admin/alerts/low-stock', icon: AlertTriangle },
    { label: 'Reports & Analytics', path: '/admin/reports', icon: BarChart3 },
    { label: 'Users & Customers', path: '/admin/users', icon: Users, adminOnly: true },
  ];

  return (
    <>
      {isOpen && (
        <div
          className="admin-sidebar-backdrop"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside className={`admin-sidebar ${isOpen ? 'is-open' : ''}`}>
        <div className="admin-sidebar-header">
          <div className="admin-brand">
            <div className="admin-brand-icon">
              <Pill size={20} />
            </div>
            <div>
              <h1 className="admin-brand-title">PharmaCare Admin</h1>
              <p className="admin-brand-sub">Inventory & FEFO</p>
            </div>
          </div>
        </div>

        <div className="admin-sidebar-nav">
          <div className="admin-nav-section-label">
            Inventory Operations
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setIsOpen(false)}
                end={item.end}
                className={({ isActive }) =>
                  `admin-nav-link ${isActive ? 'is-active' : ''}`
                }
              >
                <div className="admin-nav-link-left">
                  <Icon size={16} className="admin-nav-icon" />
                  <span>{item.label}</span>
                </div>
                {item.adminOnly && (
                  <span className="admin-admin-pill">
                    Admin
                  </span>
                )}
              </NavLink>
            );
          })}

          <div className="admin-sidebar-store-wrap">
            <button
              onClick={() => navigate('/medicines')}
              className="admin-store-btn"
            >
              <Store size={16} />
              <span>View Live Storefront</span>
            </button>
          </div>
        </div>

        <div className="admin-sidebar-footer">
          <div className="admin-user-card">
            <div className="admin-user-info">
              <div className="admin-user-avatar">
                {user?.name?.charAt(0) || 'M'}
              </div>
              <div className="admin-user-meta">
                <div className="admin-user-name">{user?.full_name || user?.name || 'Meghana'}</div>
                <div className="admin-user-role">Sole Admin</div>
              </div>
            </div>
            <button
              onClick={() => navigate('/logout')}
              title="Logout"
              className="admin-icon-logout"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
