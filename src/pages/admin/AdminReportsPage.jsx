import React, { useState, useEffect } from 'react';
import {
  getSalesAnalytics,
  getPurchaseAnalytics,
  getMedicineVelocity,
  getInventorySummary,
  getSuppliersReport,
  getStockMovements,
  downloadSalesCsv,
  downloadInventoryCsv,
  downloadPurchasesCsv,
  downloadSuppliersCsv
} from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatCard from '../../components/common/StatCard';
import Pagination from '../../components/common/Pagination';
import Badge from '../../components/common/Badge';
import {
  TrendingUp,
  Download,
  Calendar,
  DollarSign,
  Boxes,
  FileSpreadsheet,
  RefreshCw,
  Truck,
  ShoppingCart,
  Receipt,
  AlertTriangle,
  Skull
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';

export default function ReportsPage() {
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('sales');
  const [periodDays, setPeriodDays] = useState(30);

  const [salesAnalytics, setSalesAnalytics] = useState(null);
  const [purchaseAnalytics, setPurchaseAnalytics] = useState(null);
  const [medicineVelocity, setMedicineVelocity] = useState(null);
  const [inventorySummary, setInventorySummary] = useState(null);
  const [suppliersReport, setSuppliersReport] = useState([]);

  const [movements, setMovements] = useState([]);
  const [totalMovements, setTotalMovements] = useState(0);
  const [movementsPage, setMovementsPage] = useState(1);
  const [movementTypeFilter, setMovementTypeFilter] = useState('');

  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState({
    sales: false,
    inventory: false,
    purchases: false,
    suppliers: false,
  });

  const fetchReportsData = async () => {
    setIsLoading(true);
    try {
      const [salesData, purchaseData, velocityData, invData, supData, movementsData] = await Promise.all([
        getSalesAnalytics(periodDays),
        getPurchaseAnalytics(periodDays),
        getMedicineVelocity(10),
        getInventorySummary(),
        getSuppliersReport(),
        getStockMovements({
          page: movementsPage,
          page_size: 15,
          movement_type: movementTypeFilter || undefined,
        }),
      ]);

      setSalesAnalytics(salesData);
      setPurchaseAnalytics(purchaseData);
      setMedicineVelocity(velocityData);
      setInventorySummary(invData);
      setSuppliersReport(supData || []);
      setMovements(movementsData.items || []);
      setTotalMovements(movementsData.total || 0);
    } catch {
      showToast('Error loading reporting and analytics metrics.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReportsData();
  }, [periodDays, movementsPage, movementTypeFilter]);

  const handleExport = async (type) => {
    setIsExporting((prev) => ({ ...prev, [type]: true }));
    try {
      let data, filename;
      const todayStr = new Date().toISOString().slice(0, 10);

      if (type === 'sales') {
        data = await downloadSalesCsv();
        filename = `sales_report_${todayStr}.csv`;
      } else if (type === 'inventory') {
        data = await downloadInventoryCsv();
        filename = `inventory_valuation_${todayStr}.csv`;
      } else if (type === 'purchases') {
        data = await downloadPurchasesCsv();
        filename = `purchases_report_${todayStr}.csv`;
      } else if (type === 'suppliers') {
        data = await downloadSuppliersCsv();
        filename = `suppliers_report_${todayStr}.csv`;
      }

      const blob = new Blob([data], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      showToast(`Exported ${type} CSV successfully.`, 'success');
    } catch {
      showToast(`Failed to export ${type} report.`, 'error');
    } finally {
      setIsExporting((prev) => ({ ...prev, [type]: false }));
    }
  };

  return (
    <div className="admin-page">
      {/* Header & Export Actions */}
      <div className="admin-hero-banner admin-hero-banner--lg">
        <div>
          <div className="admin-hero-kicker">
            <span className="admin-kicker-pill admin-kicker-pill--emerald">
              Business Intelligence
            </span>
            <span className="admin-kicker-dot">•</span>
            <span className="admin-kicker-meta">Reconciled Financial & Movement Ledger</span>
          </div>
          <h1 className="admin-page-title">
            Reports & Inventory Analytics
          </h1>
          <p className="admin-page-desc">
            Audit daily, weekly & monthly sales, procurement history, stock valuations, fast/slow velocity, and supplier spend.
          </p>
        </div>

        {/* Timeframe & Multi-CSV Export Actions */}
        <div className="admin-hero-actions admin-hero-actions--sm">
          <div className="admin-select-pill">
            <Calendar size={14} className="admin-text-muted" />
            <select
              value={periodDays}
              onChange={(e) => setPeriodDays(Number(e.target.value))}
              className="admin-select-inline"
            >
              <option value={7}>Last 7 Days (Weekly)</option>
              <option value={14}>Last 14 Days</option>
              <option value={30}>Last 30 Days (Monthly)</option>
              <option value={90}>Last 90 Days (Quarterly)</option>
              <option value={365}>Last 365 Days (Annual)</option>
            </select>
          </div>

          <button
            onClick={() => handleExport('sales')}
            disabled={isExporting.sales}
            className="admin-btn admin-btn--sm admin-btn-secondary"
          >
            {isExporting.sales ? (
              <RefreshCw size={14} className="admin-spin" style={{ color: 'var(--adm-emerald-600)' }} />
            ) : (
              <FileSpreadsheet size={14} style={{ color: 'var(--adm-emerald-600)' }} />
            )}
            <span>Sales CSV</span>
          </button>

          <button
            onClick={() => handleExport('inventory')}
            disabled={isExporting.inventory}
            className="admin-btn admin-btn--sm admin-btn-secondary"
          >
            {isExporting.inventory ? (
              <RefreshCw size={14} className="admin-spin" style={{ color: 'var(--adm-blue-600)' }} />
            ) : (
              <Download size={14} style={{ color: 'var(--adm-blue-600)' }} />
            )}
            <span>Inventory CSV</span>
          </button>

          <button
            onClick={() => handleExport('purchases')}
            disabled={isExporting.purchases}
            className="admin-btn admin-btn--sm admin-btn-secondary"
          >
            {isExporting.purchases ? (
              <RefreshCw size={14} className="admin-spin" style={{ color: 'var(--adm-amber-600)' }} />
            ) : (
              <ShoppingCart size={14} style={{ color: 'var(--adm-amber-600)' }} />
            )}
            <span>Purchases CSV</span>
          </button>

          <button
            onClick={() => handleExport('suppliers')}
            disabled={isExporting.suppliers}
            className="admin-btn admin-btn--sm admin-btn-secondary"
          >
            {isExporting.suppliers ? (
              <RefreshCw size={14} className="admin-spin" style={{ color: 'var(--adm-purple-600)' }} />
            ) : (
              <Truck size={14} style={{ color: 'var(--adm-purple-600)' }} />
            )}
            <span>Vendors CSV</span>
          </button>
        </div>
      </div>

      {/* Global Financial Reconciliation Cards */}
      <div className="admin-grid-kpi-5">
        <StatCard
          title={`Total Revenue (${periodDays}d)`}
          value={salesAnalytics ? `₹${salesAnalytics.total_revenue?.toFixed(2)}` : '...'}
          subtext={`${salesAnalytics?.total_invoices || 0} completed invoices`}
          icon={DollarSign}
          variant="emerald"
        />
        <StatCard
          title={`Procurement Spend (${periodDays}d)`}
          value={purchaseAnalytics ? `₹${purchaseAnalytics.total_spend?.toFixed(2)}` : '...'}
          subtext={`${purchaseAnalytics?.total_orders || 0} purchase orders placed`}
          icon={ShoppingCart}
          variant="purple"
        />
        <StatCard
          title="Stock Purchase Valuation"
          value={inventorySummary ? `₹${inventorySummary.inventory_purchase_value?.toFixed(2)}` : '...'}
          subtext={`${inventorySummary?.total_stock_units || 0} active units in stock`}
          icon={Boxes}
          variant="blue"
        />
        <StatCard
          title="Near-Expiry Valuation"
          value={inventorySummary ? `₹${(inventorySummary.near_expiry_valuation || 0).toFixed(2)}` : '...'}
          subtext={`${inventorySummary?.near_expiry_batches_count || 0} batches (<90d at risk)`}
          icon={AlertTriangle}
          variant={inventorySummary?.near_expiry_valuation > 0 ? 'amber' : 'emerald'}
        />
        <StatCard
          title="Expired Stock Loss"
          value={inventorySummary ? `₹${inventorySummary.expired_inventory_loss?.toFixed(2)}` : '...'}
          subtext={`${inventorySummary?.expired_batches_count || 0} batches quarantined`}
          icon={Skull}
          variant={inventorySummary?.expired_inventory_loss > 0 ? 'rose' : 'emerald'}
        />
      </div>

      {/* Report View Tabs Navigation */}
      <div className="admin-tabs-pill admin-tabs-pill--bordered">
        <button
          onClick={() => setActiveTab('sales')}
          className={`admin-tab-pill ${activeTab === 'sales' ? 'is-active' : ''}`}
        >
          <Receipt size={16} />
          <span>Sales & Revenue</span>
        </button>
        <button
          onClick={() => setActiveTab('purchases')}
          className={`admin-tab-pill ${activeTab === 'purchases' ? 'is-active' : ''}`}
        >
          <ShoppingCart size={16} />
          <span>Purchase History & Spend</span>
        </button>
        <button
          onClick={() => setActiveTab('inventory')}
          className={`admin-tab-pill ${activeTab === 'inventory' ? 'is-active' : ''}`}
        >
          <Boxes size={16} />
          <span>Inventory Valuations & Ledger</span>
        </button>
        <button
          onClick={() => setActiveTab('velocity')}
          className={`admin-tab-pill ${activeTab === 'velocity' ? 'is-active' : ''}`}
        >
          <TrendingUp size={16} />
          <span>Movement Velocity (Fast/Slow)</span>
        </button>
        <button
          onClick={() => setActiveTab('suppliers')}
          className={`admin-tab-pill ${activeTab === 'suppliers' ? 'is-active' : ''}`}
        >
          <Truck size={16} />
          <span>Supplier Performance</span>
        </button>
      </div>

      {/* TAB 1: SALES & REVENUE REPORT */}
      {activeTab === 'sales' && (
        <div className="admin-page">
          <div className="admin-grid-3">
            <div className="admin-card admin-card--p5">
              <span className="admin-stat-label">Daily Sales (Today)</span>
              <div className="admin-page-title" style={{ fontWeight: 900 }}>
                ₹{salesAnalytics?.today?.revenue?.toFixed(2) || '0.00'}
              </div>
              <p className="admin-stat-sub">
                {salesAnalytics?.today?.invoices || 0} completed invoices today
              </p>
            </div>

            <div className="admin-card admin-card--p5">
              <span className="admin-stat-label">Weekly Sales (Past 7 Days)</span>
              <div className="admin-page-title" style={{ fontWeight: 900 }}>
                ₹{salesAnalytics?.weekly?.revenue?.toFixed(2) || '0.00'}
              </div>
              <p className="admin-stat-sub">
                {salesAnalytics?.weekly?.invoices || 0} completed invoices
              </p>
            </div>

            <div className="admin-card admin-card--p5">
              <span className="admin-stat-label">Monthly Sales (Past 30 Days)</span>
              <div className="admin-page-title" style={{ fontWeight: 900 }}>
                ₹{salesAnalytics?.monthly?.revenue?.toFixed(2) || '0.00'}
              </div>
              <p className="admin-stat-sub">
                {salesAnalytics?.monthly?.invoices || 0} completed invoices
              </p>
            </div>
          </div>

          <div className="admin-grid-charts">
            <div className="admin-col-span-2 admin-card admin-card--p5">
              <div className="admin-chart-header">
                <div>
                  <h3 className="admin-chart-title">Daily Sales Revenue Timeline</h3>
                  <p className="admin-chart-sub">Aggregated revenue per day across selected period</p>
                </div>
                <Badge variant="success">₹{salesAnalytics?.total_revenue?.toFixed(2) || '0.00'}</Badge>
              </div>

              <div className="admin-chart-box">
                {salesAnalytics?.daily_trend?.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={salesAnalytics.daily_trend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="areaRev" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}`} />
                      <Tooltip
                        formatter={(val) => [`₹${Number(val).toFixed(2)}`, 'Revenue']}
                        labelStyle={{ fontWeight: 'bold' }}
                        contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }}
                      />
                      <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2.5} fill="url(#areaRev)" />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="admin-chart-empty">
                    No sales recorded in this timeframe.
                  </div>
                )}
              </div>
            </div>

            <div className="admin-card admin-card--p5">
              <div className="admin-chart-header">
                <div>
                  <h3 className="admin-chart-title">Payment Breakdown</h3>
                  <p className="admin-chart-sub">Distribution by payment method</p>
                </div>
              </div>

              <div className="admin-chart-box">
                {salesAnalytics?.payment_methods?.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={salesAnalytics.payment_methods} margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="method" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}`} />
                      <Tooltip
                        formatter={(val) => [`₹${Number(val).toFixed(2)}`, 'Revenue']}
                        contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }}
                      />
                      <Bar dataKey="revenue" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="admin-chart-empty">
                    No payment data recorded.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PURCHASES & PROCUREMENT SPEND */}
      {activeTab === 'purchases' && (
        <div className="admin-grid-2">
          <div className="admin-card admin-card--p5">
            <div className="admin-chart-header">
              <div>
                <h3 className="admin-chart-title">Procurement Spend Timeline</h3>
                <p className="admin-chart-sub">Daily purchase expenditure across selected period</p>
              </div>
              <Badge variant="purple">₹{purchaseAnalytics?.total_spend?.toFixed(2) || '0.00'}</Badge>
            </div>

            <div className="admin-chart-box">
              {purchaseAnalytics?.daily_trend?.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={purchaseAnalytics.daily_trend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="areaSpend" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}`} />
                    <Tooltip
                      formatter={(val) => [`₹${Number(val).toFixed(2)}`, 'Spend']}
                      contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }}
                    />
                    <Area type="monotone" dataKey="spend" stroke="#8b5cf6" strokeWidth={2.5} fill="url(#areaSpend)" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="admin-chart-empty">
                  No procurement orders placed in this timeframe.
                </div>
              )}
            </div>
          </div>

          <div className="admin-card admin-card--p5">
            <div className="admin-chart-header">
              <div>
                <h3 className="admin-chart-title">Top Suppliers by Spend</h3>
                <p className="admin-chart-sub">Highest vendor purchase expenditure</p>
              </div>
            </div>

            <div className="admin-chart-box">
              {purchaseAnalytics?.top_suppliers?.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={purchaseAnalytics.top_suppliers} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="supplier_name" tick={{ fontSize: 10, fill: '#64748b' }} interval={0} angle={-15} textAnchor="end" />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}`} />
                    <Tooltip
                      formatter={(val) => [`₹${Number(val).toFixed(2)}`, 'Spend']}
                      contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }}
                    />
                    <Bar dataKey="spend" fill="#a855f7" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="admin-chart-empty">
                  No vendor spend recorded yet.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: INVENTORY VALUATION & AUDIT LEDGER */}
      {activeTab === 'inventory' && (
        <div className="admin-page">
          <div className="admin-grid-4">
            <div className="admin-card admin-card--p5">
              <span className="admin-stat-label">Purchase Cost Basis</span>
              <div className="admin-page-title" style={{ fontWeight: 900 }}>
                ₹{inventorySummary?.inventory_purchase_value?.toFixed(2) || '0.00'}
              </div>
              <p className="admin-stat-sub">
                Capital deployed across {inventorySummary?.total_stock_units || 0} non-expired units
              </p>
            </div>

            <div className="admin-card admin-card--p5">
              <span className="admin-stat-label">Retail Selling Value</span>
              <div className="admin-page-title admin-text-emerald" style={{ fontWeight: 900 }}>
                ₹{inventorySummary?.inventory_selling_value?.toFixed(2) || '0.00'}
              </div>
              <p className="admin-stat-sub">
                Expected revenue at retail prices
              </p>
            </div>

            <div className="admin-card admin-card--p5">
              <span className="admin-stat-label">Potential Gross Profit</span>
              <div className="admin-page-title" style={{ fontWeight: 900, color: 'var(--adm-emerald-800)' }}>
                ₹{inventorySummary?.potential_profit?.toFixed(2) || '0.00'}
              </div>
              <p className="admin-stat-sub">
                Estimated margin: {(inventorySummary?.inventory_purchase_value > 0 ? ((inventorySummary.potential_profit / inventorySummary.inventory_purchase_value) * 100).toFixed(1) : 0)}%
              </p>
            </div>

            <div className="admin-card admin-card--p5">
              <span className="admin-stat-label">Near-Expiry Capital at Risk</span>
              <div className="admin-page-title admin-text-amber" style={{ fontWeight: 900 }}>
                ₹{(inventorySummary?.near_expiry_valuation || 0).toFixed(2)}
              </div>
              <p className="admin-stat-sub">
                {inventorySummary?.near_expiry_batches_count || 0} batch lots expiring within 90 days
              </p>
            </div>
          </div>

          <div className="admin-card admin-card--p5 admin-card--table admin-stack-md">
            <div className="admin-flex-between" style={{ flexWrap: 'wrap' }}>
              <div>
                <h3 className="admin-chart-title">Stock Movements & Audit Ledger</h3>
                <p className="admin-chart-sub">
                  Immutable historical trace of every inventory addition, deduction, adjustment, and disposal
                </p>
              </div>

              <div className="admin-filter-col-sm">
                <select
                  value={movementTypeFilter}
                  onChange={(e) => {
                    setMovementTypeFilter(e.target.value);
                    setMovementsPage(1);
                  }}
                  className="admin-filter-select"
                  style={{ textTransform: 'uppercase', fontWeight: 600 }}
                >
                  <option value="">All Movement Types</option>
                  <option value="purchase">Purchases (Inflow)</option>
                  <option value="sale">Sales (Outflow)</option>
                  <option value="adjustment">Adjustments</option>
                  <option value="return">Returns</option>
                  <option value="expired_disposal">Expired Disposal</option>
                </select>
              </div>
            </div>

            <div className="admin-table-wrap admin-table-box">
              <table className="admin-table admin-table--compact">
                <thead>
                  <tr>
                    <th>Date / Time</th>
                    <th>Type</th>
                    <th>Medicine & Batch</th>
                    <th className="admin-th-center">Quantity Delta</th>
                    <th className="admin-th-center">Balance After</th>
                    <th>Reference Invoice</th>
                    <th>Staff / User</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <tr>
                      <td colSpan={7} className="admin-table-loading">
                        Loading ledger movements...
                      </td>
                    </tr>
                  ) : movements.length > 0 ? (
                    movements.map((m) => {
                      const isPositive = m.quantity > 0;
                      return (
                        <tr key={m.id}>
                          <td className="admin-td-mono" style={{ color: 'var(--adm-text-600)' }}>
                            {new Date(m.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                          </td>
                          <td style={{ textTransform: 'uppercase', fontWeight: 700, fontSize: '10px' }}>
                            <span
                              style={{
                                padding: '0.125rem 0.5rem',
                                borderRadius: '0.375rem',
                                backgroundColor:
                                  m.movement_type === 'purchase'
                                    ? 'var(--adm-emerald-50)'
                                    : m.movement_type === 'sale'
                                    ? 'var(--adm-blue-50)'
                                    : 'var(--adm-surface-alt)',
                                color:
                                  m.movement_type === 'purchase'
                                    ? 'var(--adm-emerald-700)'
                                    : m.movement_type === 'sale'
                                    ? 'var(--adm-blue-700)'
                                    : 'var(--adm-text-700)',
                              }}
                            >
                              {m.movement_type}
                            </span>
                          </td>
                          <td>
                            <div className="admin-td-bold">{m.medicine_name || `Med #${m.medicine_id}`}</div>
                            <div className="admin-td-sub--xs admin-td-mono">Batch #{m.batch_number || m.batch_id}</div>
                          </td>
                          <td className="admin-td-center admin-td-bold admin-td-mono">
                            <span className={isPositive ? 'admin-text-emerald' : 'admin-text-rose'}>
                              {isPositive ? `+${m.quantity}` : m.quantity}
                            </span>
                          </td>
                          <td className="admin-td-center admin-td-mono admin-td-bold">
                            {m.balance_after}
                          </td>
                          <td className="admin-td-mono" style={{ color: 'var(--adm-text-600)' }}>
                            {m.reference_id || '—'}
                          </td>
                          <td style={{ color: 'var(--adm-text-600)' }}>
                            {m.user?.full_name || m.user?.username || 'System'}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={7} className="admin-table-empty">
                        No movements recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <Pagination
              page={movementsPage}
              totalPages={Math.ceil(totalMovements / 15)}
              totalItems={totalMovements}
              pageSize={15}
              onPageChange={setMovementsPage}
            />
          </div>
        </div>
      )}

      {/* TAB 4: MOVEMENT VELOCITY (FAST/SLOW MOVING MEDICINES) */}
      {activeTab === 'velocity' && (
        <div className="admin-grid-2">
          <div className="admin-card admin-card--p5">
            <div className="admin-chart-header">
              <div>
                <h3 className="admin-chart-title">Fast-Moving Medicines (Top Turnover)</h3>
                <p className="admin-chart-sub">Highest sales volume and revenue generation</p>
              </div>
              <Badge variant="primary">High Demand</Badge>
            </div>

            <div className="admin-chart-box--lg">
              {medicineVelocity?.fast_moving?.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={medicineVelocity.fast_moving} margin={{ top: 10, right: 10, left: 0, bottom: 25 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="medicine_name" tick={{ fontSize: 10, fill: '#64748b' }} interval={0} angle={-15} textAnchor="end" />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      formatter={(val, name) => [val, name === 'units_sold' ? 'Units Sold' : 'Revenue']}
                      contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }}
                    />
                    <Bar dataKey="units_sold" fill="#10b981" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="admin-chart-empty">
                  No sales velocity data recorded yet.
                </div>
              )}
            </div>
          </div>

          <div className="admin-card admin-card--p5">
            <div className="admin-chart-header">
              <div>
                <h3 className="admin-chart-title">Slow-Moving Medicines (Low Turnover)</h3>
                <p className="admin-chart-sub">Items with 0 or minimal sales requiring discount or phase-out</p>
              </div>
              <Badge variant="warning">Low Demand</Badge>
            </div>

            <div className="admin-chart-box--lg">
              {medicineVelocity?.slow_moving?.length > 0 ? (
                <div className="admin-table-box" style={{ maxHeight: '16rem', overflowY: 'auto' }}>
                  <table className="admin-table admin-table--compact">
                    <thead>
                      <tr>
                        <th>Medicine Name</th>
                        <th className="admin-th-center">Units Sold</th>
                        <th className="admin-th-right">Revenue</th>
                      </tr>
                    </thead>
                    <tbody>
                      {medicineVelocity.slow_moving.map((m) => (
                        <tr key={m.medicine_id}>
                          <td style={{ fontWeight: 600, color: 'var(--adm-text-900)' }}>{m.medicine_name}</td>
                          <td className="admin-td-center admin-td-mono admin-td-bold" style={{ color: 'var(--adm-text-500)' }}>
                            {m.units_sold}
                          </td>
                          <td className="admin-td-right admin-td-mono" style={{ color: 'var(--adm-text-500)' }}>
                            ₹{m.revenue.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="admin-chart-empty">
                  All formulations have recorded positive turnover.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: SUPPLIER PERFORMANCE REPORT */}
      {activeTab === 'suppliers' && (
        <div className="admin-card admin-card--p5 admin-card--table admin-stack-lg">
          <div>
            <h3 className="admin-chart-title">Cross-Supplier Procurement Matrix</h3>
            <p className="admin-chart-sub">
              Comparative analysis of vendor procurement spend, orders fulfilled, active stock, and expired batch lots.
            </p>
          </div>

          <div className="admin-table-wrap admin-table-box">
            <table className="admin-table admin-table--compact">
              <thead>
                <tr>
                  <th>Supplier Name</th>
                  <th>Contact</th>
                  <th className="admin-th-center">Orders Fulfilled</th>
                  <th className="admin-th-right">Total Spend (₹)</th>
                  <th className="admin-th-center">Batches Supplied</th>
                  <th className="admin-th-center">Active Stock Units</th>
                  <th className="admin-th-center">Expired Batches</th>
                  <th className="admin-th-center">Vendor Rating</th>
                </tr>
              </thead>
              <tbody>
                {suppliersReport.length > 0 ? (
                  suppliersReport.map((sup) => (
                    <tr key={sup.supplier_id}>
                      <td>
                        <div className="admin-td-bold">{sup.supplier_name}</div>
                        <div className="admin-td-sub--xs admin-td-mono">ID #{sup.supplier_id}</div>
                      </td>
                      <td style={{ color: 'var(--adm-text-600)' }}>
                        <div>{sup.contact_person}</div>
                        <div className="admin-td-sub--xs">{sup.phone}</div>
                      </td>
                      <td className="admin-td-center admin-td-mono admin-td-bold" style={{ color: 'var(--adm-text-800)' }}>
                        {sup.total_orders}
                      </td>
                      <td className="admin-td-right admin-td-mono admin-td-bold">
                        ₹{sup.total_spend?.toFixed(2)}
                      </td>
                      <td className="admin-td-center admin-td-mono" style={{ color: 'var(--adm-text-700)' }}>
                        {sup.batches_supplied}
                      </td>
                      <td className="admin-td-center admin-td-mono admin-td-bold admin-text-emerald">
                        {sup.active_stock_units}
                      </td>
                      <td className="admin-td-center admin-td-mono admin-td-bold">
                        <span className={sup.expired_batches_count > 0 ? 'admin-text-rose' : 'admin-text-light'}>
                          {sup.expired_batches_count}
                        </span>
                      </td>
                      <td className="admin-td-center">
                        <Badge variant={sup.expired_batches_count > 0 ? 'warning' : 'success'}>
                          {sup.expired_batches_count > 0 ? 'Review Expiries' : 'Reliable'}
                        </Badge>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="admin-table-empty">
                      No supplier records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
