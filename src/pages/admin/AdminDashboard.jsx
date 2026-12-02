import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getInventorySummary,
  getSalesAnalytics,
  getSales,
  getAlerts,
  scanAlerts,
  resolveAlert
} from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatCard from '../../components/common/StatCard';
import Badge from '../../components/common/Badge';
import {
  Pill,
  Boxes,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  CalendarClock,
  Skull,
  Receipt,
  ShoppingCart,
  RefreshCw,
  ArrowRight,
  CheckCircle2
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

export default function Dashboard() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [inventory, setInventory] = useState(null);
  const [salesAnalytics, setSalesAnalytics] = useState(null);
  const [recentSales, setRecentSales] = useState([]);
  const [urgentAlerts, setUrgentAlerts] = useState([]);
  const [, setIsLoading] = useState(true);
  const [isScanning, setIsScanning] = useState(false);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      const [invData, salesData, salesList, alertsList] = await Promise.all([
        getInventorySummary(),
        getSalesAnalytics(14),
        getSales({ page: 1, page_size: 5 }),
        getAlerts({ is_resolved: false, page: 1, page_size: 4 })
      ]);

      setInventory(invData);
      setSalesAnalytics(salesData);
      setRecentSales(salesList.items || []);
      setUrgentAlerts(alertsList.items || []);
    } catch {
      showToast('Error loading live dashboard metrics.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleRunAlertScan = async () => {
    setIsScanning(true);
    try {
      const res = await scanAlerts(90);
      showToast(`Scan complete: ${res.new_alerts_registered} new alerts registered.`, 'success');
      fetchDashboardData();
    } catch {
      showToast('Alert scanning failed.', 'error');
    } finally {
      setIsScanning(false);
    }
  };

  const handleQuickResolve = async (e, alertId) => {
    e.stopPropagation();
    try {
      await resolveAlert(alertId);
      showToast('Alert marked as resolved.', 'success');
      fetchDashboardData();
    } catch {
      showToast('Failed to resolve alert.', 'error');
    }
  };

  return (
    <div className="admin-page">
      {/* Top Banner & Quick Actions */}
      <div className="admin-hero-banner">
        <div>
          <div className="admin-hero-kicker">
            <Badge variant="primary">Real-time System Status</Badge>
            <span className="admin-kicker-dot">•</span>
            <span className="admin-kicker-meta">Auto-synced with MySQL Database</span>
          </div>
          <h1 className="admin-page-title">
            Pharmacy Operations Dashboard
          </h1>
          <p className="admin-page-desc">
            Monitor inventory health, FEFO dispensing queues, daily revenue, and expiration alerts.
          </p>
        </div>

        <div className="admin-hero-actions">
          <button
            onClick={handleRunAlertScan}
            disabled={isScanning}
            className="admin-btn admin-btn-secondary"
          >
            <RefreshCw size={14} className={isScanning ? 'admin-spin' : ''} />
            <span>Scan Expiries</span>
          </button>
          <button
            onClick={() => navigate('/admin/purchases')}
            className="admin-btn admin-btn-secondary"
          >
            <ShoppingCart size={14} />
            <span>Record Purchase</span>
          </button>
          <button
            onClick={() => navigate('/admin/sales')}
            className="admin-btn admin-btn-primary"
          >
            <Receipt size={14} />
            <span>New Sale (POS)</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="admin-grid-kpi-4">
        <StatCard
          title="Total Medicines"
          value={inventory ? inventory.total_medicines : '...'}
          subtext="Active pharmaceutical formulations"
          icon={Pill}
          variant="blue"
          onClick={() => navigate('/admin/medicines')}
        />
        <StatCard
          title="Available Stock"
          value={inventory ? `${inventory.total_stock_units} Units` : '...'}
          subtext={`Valuation: ₹${inventory?.inventory_selling_value?.toFixed(2) || '0.00'}`}
          icon={Boxes}
          variant="emerald"
          onClick={() => navigate('/admin/batches')}
        />
        <StatCard
          title="Today's Sales"
          value={salesAnalytics ? `₹${(salesAnalytics.today?.revenue ?? 0).toFixed(2)}` : '...'}
          subtext={`${salesAnalytics?.today?.invoices || 0} completed invoices today`}
          icon={TrendingUp}
          variant="purple"
          badgeText="Today"
          onClick={() => navigate('/admin/reports')}
        />
        <StatCard
          title="Inventory Valuation"
          value={inventory ? `₹${inventory.inventory_purchase_value?.toFixed(2)}` : '...'}
          subtext={`Est. Profit Margin: ₹${inventory?.potential_profit?.toFixed(2) || '0.00'}`}
          icon={DollarSign}
          variant="emerald"
        />
      </div>

      {/* Operational Watchlist Banner (Expiry & Low-Stock Alerts) */}
      <div className="admin-grid-3">
        <div
          onClick={() => navigate('/admin/alerts/low-stock')}
          className="admin-alert-tile admin-alert-tile--amber is-clickable"
        >
          <div className="admin-tile-left">
            <div className="admin-tile-icon admin-tile-icon--amber">
              <AlertTriangle size={20} />
            </div>
            <div>
              <div className="admin-tile-val admin-tile-val--amber">
                {inventory?.low_stock_medicines_count || 0}
              </div>
              <div className="admin-tile-label admin-tile-label--amber">Low-Stock Medicines</div>
            </div>
          </div>
          <ArrowRight size={16} className="admin-text-amber" />
        </div>

        <div
          onClick={() => navigate('/admin/alerts/expiry')}
          className="admin-alert-tile admin-alert-tile--blue is-clickable"
        >
          <div className="admin-tile-left">
            <div className="admin-tile-icon admin-tile-icon--blue">
              <CalendarClock size={20} />
            </div>
            <div>
              <div className="admin-tile-val admin-tile-val--blue">
                {inventory?.near_expiry_batches_count || 0}
              </div>
              <div className="admin-tile-label admin-tile-label--blue">Near-Expiry Batches (&lt;90d)</div>
            </div>
          </div>
          <ArrowRight size={16} style={{ color: 'var(--adm-blue-600)' }} />
        </div>

        <div
          onClick={() => navigate('/admin/alerts/expiry')}
          className="admin-alert-tile admin-alert-tile--rose is-clickable"
        >
          <div className="admin-tile-left">
            <div className="admin-tile-icon admin-tile-icon--rose">
              <Skull size={20} />
            </div>
            <div>
              <div className="admin-tile-val admin-tile-val--rose">
                {inventory?.expired_batches_count || 0}
              </div>
              <div className="admin-tile-label admin-tile-label--rose">
                Expired Batches (₹{inventory?.expired_inventory_loss?.toFixed(2) || '0.00'})
              </div>
            </div>
          </div>
          <ArrowRight size={16} className="admin-text-rose" />
        </div>
      </div>

      {/* Main Charts & Analytics Row */}
      <div className="admin-grid-charts">
        {/* Sales Trend Chart (2 columns) */}
        <div className="admin-col-span-2 admin-card admin-card--p5">
          <div className="admin-chart-header">
            <div>
              <h3 className="admin-chart-title">14-Day Sales Revenue Trend</h3>
              <p className="admin-chart-sub">Daily completed invoice revenue</p>
            </div>
            <Badge variant="success">Completed Invoices</Badge>
          </div>

          <div className="admin-chart-box">
            {salesAnalytics?.daily_trend?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salesAnalytics.daily_trend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={(val) => `₹${val}`} />
                  <Tooltip
                    formatter={(val) => [`₹${Number(val).toFixed(2)}`, 'Revenue']}
                    labelStyle={{ fontWeight: 'bold', color: '#0f172a' }}
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRevenue)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="admin-chart-empty">
                <Receipt size={32} strokeWidth={1.25} />
                <p>No completed sales recorded in the past 14 days yet.</p>
              </div>
            )}
          </div>
        </div>

        {/* Urgent Alerts Widget */}
        <div className="admin-card admin-card--p5 admin-alerts-widget">
          <div>
            <div className="admin-chart-header">
              <h3 className="admin-chart-title">Urgent Alerts</h3>
              <div className="admin-flex-center" style={{ fontSize: '0.75rem' }}>
                <button
                  onClick={() => navigate('/admin/alerts/low-stock')}
                  className="admin-btn-text-amber"
                >
                  Low Stock
                </button>
                <span style={{ color: 'var(--adm-text-300)' }}>•</span>
                <button
                  onClick={() => navigate('/admin/alerts/expiry')}
                  className="admin-btn-text-emerald"
                >
                  Expiry
                </button>
              </div>
            </div>

            <div className="admin-stack-md">
              {urgentAlerts.length > 0 ? (
                urgentAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    onClick={() => {
                      if (alert.alert_type === 'low_stock' || alert.alert_type === 'out_of_stock') {
                        navigate('/admin/alerts/low-stock');
                      } else {
                        navigate('/admin/alerts/expiry');
                      }
                    }}
                    className={`admin-alert-item ${
                      alert.severity === 'critical' ? 'admin-alert-item--critical' : 'admin-alert-item--warning'
                    }`}
                  >
                    <div className="admin-alert-item-top">
                      <span className="admin-alert-type">
                        {alert.alert_type.replace('_', ' ')}
                      </span>
                      <div className="admin-flex-center">
                        <span className="admin-alert-date">
                          {new Date(alert.created_at).toLocaleDateString()}
                        </span>
                        <button
                          onClick={(e) => handleQuickResolve(e, alert.id)}
                          title="Acknowledge & Resolve Alert"
                          className="admin-alert-resolve-btn"
                        >
                          <CheckCircle2 size={14} />
                        </button>
                      </div>
                    </div>
                    <p style={{ fontWeight: 500 }}>{alert.message}</p>
                  </div>
                ))
              ) : (
                <div className="admin-widget-empty">
                  <CheckCircle2 size={32} style={{ color: 'var(--adm-emerald-500)' }} />
                  <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--adm-text-700)' }}>
                    All inventory alerts resolved
                  </p>
                  <p style={{ fontSize: '11px', color: 'var(--adm-text-400)' }}>
                    Stock thresholds and expiry dates within acceptable ranges.
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="admin-widget-footer">
            <span>Configured near-expiry: 90 days</span>
            <button
              onClick={handleRunAlertScan}
              className="admin-btn-text-emerald"
            >
              Re-scan now
            </button>
          </div>
        </div>
      </div>

      {/* Recent Sales Transactions */}
      <div className="admin-card admin-card--table">
        <div
          className="admin-flex-between"
          style={{
            padding: '1rem 1.5rem',
            borderBottom: '1px solid var(--adm-border)',
            backgroundColor: 'rgba(248, 250, 252, 0.5)',
          }}
        >
          <div>
            <h3 className="admin-chart-title">Recent Sales Transactions</h3>
            <p className="admin-chart-sub">Latest sales processed at POS</p>
          </div>
          <button
            onClick={() => navigate('/admin/sales')}
            className="admin-btn-text-emerald"
          >
            <span>All Transactions</span>
            <ArrowRight size={14} />
          </button>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Date & Time</th>
                <th>Customer</th>
                <th>Payment</th>
                <th>Status</th>
                <th className="admin-th-right">Total Amount</th>
              </tr>
            </thead>
            <tbody>
              {recentSales.length > 0 ? (
                recentSales.map((sale) => (
                  <tr key={sale.id}>
                    <td className="admin-td-mono admin-td-bold">
                      {sale.invoice_number}
                    </td>
                    <td style={{ color: 'var(--adm-text-600)' }}>
                      {new Date(sale.sale_date).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                    </td>
                    <td style={{ fontWeight: 500, color: 'var(--adm-text-800)' }}>
                      {sale.customer_name || 'Walk-in'}
                    </td>
                    <td style={{ textTransform: 'uppercase', fontWeight: 600, color: 'var(--adm-text-600)' }}>
                      {sale.payment_method}
                    </td>
                    <td>
                      <Badge variant={sale.status === 'completed' ? 'success' : 'warning'}>
                        {sale.status}
                      </Badge>
                    </td>
                    <td className="admin-td-right admin-td-bold">
                      ₹{Number(sale.total_amount).toFixed(2)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="admin-table-empty">
                    No sales recorded yet. Click "New Sale (POS)" to process your first order.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
