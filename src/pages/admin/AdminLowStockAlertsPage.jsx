import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMedicines, getAlerts, scanAlerts, resolveAlert } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Pagination from '../../components/common/Pagination';
import Badge from '../../components/common/Badge';
import {
  AlertTriangle,
  RefreshCw,
  ShoppingCart,
  CheckCircle2,
  Skull,
  ShieldAlert,
  Clock
} from 'lucide-react';

export default function LowStockAlertsPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('medicines');

  const [lowStockMedicines, setLowStockMedicines] = useState([]);
  const [totalMedicines, setTotalMedicines] = useState(0);
  const [medPage, setMedPage] = useState(1);
  const [medPageSize] = useState(15);

  const [alertRecords, setAlertRecords] = useState([]);
  const [totalAlerts, setTotalAlerts] = useState(0);
  const [alertPage, setAlertPage] = useState(1);
  const [alertPageSize] = useState(15);
  const [alertTypeFilter, setAlertTypeFilter] = useState('');
  const [isResolvedFilter, setIsResolvedFilter] = useState('false');

  const [nearExpiryDays, setNearExpiryDays] = useState(90);
  const [isLoading, setIsLoading] = useState(true);
  const [isScanning, setIsScanning] = useState(false);

  const [metrics, setMetrics] = useState({
    outOfStockCount: 0,
    lowStockCount: 0,
    activeAlertsCount: 0,
    resolvedAlertsCount: 0,
  });

  const fetchMetrics = async () => {
    try {
      const [allMedsRes, activeAlertsRes, resolvedAlertsRes] = await Promise.all([
        getMedicines({ page: 1, page_size: 200, is_low_stock: true }),
        getAlerts({ page: 1, page_size: 100, is_resolved: false }),
        getAlerts({ page: 1, page_size: 100, is_resolved: true }),
      ]);

      const items = allMedsRes.items || [];
      const outOfStock = items.filter((m) => m.total_stock === 0).length;
      const lowStock = items.filter((m) => m.total_stock > 0 && m.total_stock <= m.reorder_threshold).length;

      const stockActive = (activeAlertsRes.items || []).filter(
        (a) => a.alert_type === 'low_stock' || a.alert_type === 'out_of_stock'
      ).length;

      const stockResolved = (resolvedAlertsRes.items || []).filter(
        (a) => a.alert_type === 'low_stock' || a.alert_type === 'out_of_stock'
      ).length;

      setMetrics({
        outOfStockCount: outOfStock,
        lowStockCount: lowStock,
        activeAlertsCount: stockActive,
        resolvedAlertsCount: stockResolved,
      });
    } catch {
      // Non-blocking metrics refresh
    }
  };

  const fetchLowStockMedicines = async () => {
    setIsLoading(true);
    try {
      const res = await getMedicines({
        page: medPage,
        page_size: medPageSize,
        is_low_stock: true,
      });
      setLowStockMedicines(res.items || []);
      setTotalMedicines(res.total || 0);
    } catch {
      showToast('Error loading low-stock items', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAlertRecords = async () => {
    setIsLoading(true);
    try {
      const params = {
        page: alertPage,
        page_size: alertPageSize,
        alert_type: alertTypeFilter || undefined,
        is_resolved: isResolvedFilter === 'all' ? undefined : isResolvedFilter === 'true',
      };
      const res = await getAlerts(params);
      const stockOnly = (res.items || []).filter(
        (a) => a.alert_type === 'low_stock' || a.alert_type === 'out_of_stock'
      );
      setAlertRecords(stockOnly);
      setTotalAlerts(res.total || 0);
    } catch {
      showToast('Error loading stock alert records', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  useEffect(() => {
    if (activeTab === 'medicines') {
      fetchLowStockMedicines();
    } else {
      fetchAlertRecords();
    }
  }, [activeTab, medPage, alertPage, alertTypeFilter, isResolvedFilter]);

  const handleScan = async () => {
    setIsScanning(true);
    try {
      const res = await scanAlerts(Number(nearExpiryDays));
      showToast(
        `Threshold scan complete (${nearExpiryDays}d near-expiry): ${res.new_alerts_registered} new alerts registered. Total active: ${res.total_active_alerts}.`,
        'success'
      );
      fetchMetrics();
      if (activeTab === 'medicines') {
        fetchLowStockMedicines();
      } else {
        fetchAlertRecords();
      }
    } catch {
      showToast('Scan execution failed.', 'error');
    } finally {
      setIsScanning(false);
    }
  };

  const handleResolve = async (id) => {
    try {
      await resolveAlert(id);
      showToast('Stock alert marked as acknowledged and resolved.', 'success');
      fetchMetrics();
      fetchAlertRecords();
    } catch {
      showToast('Failed to resolve alert.', 'error');
    }
  };

  const totalMedPages = Math.ceil(totalMedicines / medPageSize);
  const totalAlertPages = Math.ceil(totalAlerts / alertPageSize);

  return (
    <div className="admin-page">
      {/* Header */}
      <div className="admin-hero-banner">
        <div>
          <div className="admin-hero-kicker">
            <span className="admin-kicker-pill admin-kicker-pill--amber">
              Inventory Safety Engine
            </span>
            <span className="admin-kicker-dot">•</span>
            <span className="admin-kicker-meta">Reorder Thresholds & Deficit Tracking</span>
          </div>
          <h1 className="admin-page-title">
            Low-Stock & Reorder Alerts
          </h1>
          <p className="admin-page-desc">
            Identify medicines approaching depletion, prevent stockouts, audit resolved alerts, and trigger restock orders.
          </p>
        </div>

        <div className="admin-hero-actions">
          <div className="admin-select-pill">
            <Clock size={14} className="admin-text-muted" />
            <span className="admin-text-muted" style={{ fontSize: '0.75rem', fontWeight: 500 }}>Near Expiry:</span>
            <select
              value={nearExpiryDays}
              onChange={(e) => setNearExpiryDays(Number(e.target.value))}
              className="admin-select-inline"
            >
              <option value={30}>30 Days</option>
              <option value={60}>60 Days</option>
              <option value={90}>90 Days</option>
              <option value={180}>180 Days</option>
              <option value={365}>365 Days</option>
            </select>
          </div>

          <button
            onClick={handleScan}
            disabled={isScanning}
            className="admin-btn admin-btn-secondary"
          >
            <RefreshCw size={14} className={isScanning ? 'admin-spin' : ''} />
            <span>Re-evaluate Levels</span>
          </button>
          <button
            onClick={() => navigate('/admin/purchases')}
            className="admin-btn admin-btn-primary"
          >
            <ShoppingCart size={14} />
            <span>Create Purchase Order</span>
          </button>
        </div>
      </div>

      {/* KPI Metrics Summary */}
      <div className="admin-grid-kpi-4">
        <div className="admin-alert-tile admin-alert-tile--rose">
          <div className="admin-tile-left">
            <div className="admin-tile-icon admin-tile-icon--sm admin-tile-icon--rose">
              <Skull size={20} />
            </div>
            <div>
              <div className="admin-tile-val admin-tile-val--rose">{metrics.outOfStockCount}</div>
              <div className="admin-tile-label admin-tile-label--upper admin-tile-label--rose">Completely Out of Stock</div>
            </div>
          </div>
          <span className="admin-tile-tag admin-tile-tag--rose">Critical</span>
        </div>

        <div className="admin-alert-tile admin-alert-tile--amber">
          <div className="admin-tile-left">
            <div className="admin-tile-icon admin-tile-icon--sm admin-tile-icon--amber">
              <AlertTriangle size={20} />
            </div>
            <div>
              <div className="admin-tile-val admin-tile-val--amber">{metrics.lowStockCount}</div>
              <div className="admin-tile-label admin-tile-label--upper admin-tile-label--amber">Below Safety Threshold</div>
            </div>
          </div>
          <span className="admin-tile-tag admin-tile-tag--amber">Reorder</span>
        </div>

        <div className="admin-alert-tile admin-alert-tile--blue">
          <div className="admin-tile-left">
            <div className="admin-tile-icon admin-tile-icon--sm admin-tile-icon--blue">
              <ShieldAlert size={20} />
            </div>
            <div>
              <div className="admin-tile-val admin-tile-val--blue">{metrics.activeAlertsCount}</div>
              <div className="admin-tile-label admin-tile-label--upper admin-tile-label--blue">Active Engine Alerts</div>
            </div>
          </div>
          <span className="admin-tile-tag admin-tile-tag--blue">Unresolved</span>
        </div>

        <div className="admin-alert-tile admin-alert-tile--emerald">
          <div className="admin-tile-left">
            <div className="admin-tile-icon admin-tile-icon--sm admin-tile-icon--emerald">
              <CheckCircle2 size={20} />
            </div>
            <div>
              <div className="admin-tile-val admin-tile-val--emerald">{metrics.resolvedAlertsCount}</div>
              <div className="admin-tile-label admin-tile-label--upper admin-tile-label--emerald">Resolved / Replenished</div>
            </div>
          </div>
          <span className="admin-tile-tag admin-tile-tag--emerald">Audited</span>
        </div>
      </div>

      {/* Tab Switcher & Filters */}
      <div className="admin-filter-bar admin-filter-bar--row">
        <div className="admin-tabs-segment">
          <button
            onClick={() => setActiveTab('medicines')}
            className={`admin-tab-segment ${activeTab === 'medicines' ? 'is-active' : ''}`}
          >
            Formulary Deficits ({totalMedicines})
          </button>
          <button
            onClick={() => setActiveTab('alerts')}
            className={`admin-tab-segment ${activeTab === 'alerts' ? 'is-active' : ''}`}
          >
            Alert Engine Ledger ({totalAlerts})
          </button>
        </div>

        {activeTab === 'alerts' && (
          <div className="admin-hero-actions">
            <div className="admin-filter-col-sm">
              <select
                value={alertTypeFilter}
                onChange={(e) => {
                  setAlertTypeFilter(e.target.value);
                  setAlertPage(1);
                }}
                className="admin-filter-select"
              >
                <option value="">All Deficit Types</option>
                <option value="low_stock">Low Stock Warnings</option>
                <option value="out_of_stock">Out of Stock (Critical)</option>
              </select>
            </div>

            <div className="admin-filter-col-sm">
              <select
                value={isResolvedFilter}
                onChange={(e) => {
                  setIsResolvedFilter(e.target.value);
                  setAlertPage(1);
                }}
                className="admin-filter-select"
              >
                <option value="false">Active Only (Action Needed)</option>
                <option value="true">Resolved / Replenished</option>
                <option value="all">All Alerts (Complete History)</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Main Content Area */}
      {activeTab === 'medicines' ? (
        <div className="admin-card admin-card--table">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Medicine & Formulation</th>
                  <th>Category</th>
                  <th className="admin-th-center">Current Stock</th>
                  <th className="admin-th-center">Safety Reorder Level</th>
                  <th className="admin-th-center">Quantity Deficit</th>
                  <th className="admin-th-center">Stock Urgency</th>
                  <th className="admin-th-right">Procurement Action</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="admin-table-loading">
                      <div className="admin-table-empty-inner">
                        <div className="admin-spinner admin-spinner--amber" />
                        <span style={{ fontWeight: 500 }}>Evaluating inventory reorder thresholds...</span>
                      </div>
                    </td>
                  </tr>
                ) : lowStockMedicines.length > 0 ? (
                  lowStockMedicines.map((med) => {
                    const deficit = Math.max(0, med.reorder_threshold - med.total_stock);
                    const isDepleted = med.total_stock === 0;
                    return (
                      <tr key={med.id}>
                        <td>
                          <div className="admin-td-bold">{med.name}</div>
                          <div className="admin-td-sub" style={{ fontWeight: 500 }}>
                            {med.generic_name || med.brand || '—'}
                          </div>
                        </td>
                        <td style={{ color: 'var(--adm-text-600)' }}>
                          {med.category?.name || 'Unassigned'}
                        </td>
                        <td className="admin-td-center admin-td-bold admin-td-mono" style={{ fontSize: '0.875rem' }}>
                          <span className={isDepleted ? 'admin-text-rose' : 'admin-text-amber'}>
                            {med.total_stock}
                          </span>
                        </td>
                        <td className="admin-td-center admin-td-mono" style={{ color: 'var(--adm-text-600)' }}>
                          {med.reorder_threshold} units
                        </td>
                        <td className="admin-td-center admin-td-bold admin-td-mono admin-text-rose">
                          -{deficit} units
                        </td>
                        <td className="admin-td-center">
                          <Badge variant={isDepleted ? 'critical' : 'warning'}>
                            {isDepleted ? 'STOCKOUT CRITICAL' : 'REORDER REQUIRED'}
                          </Badge>
                        </td>
                        <td className="admin-td-right">
                          <button
                            onClick={() => navigate('/admin/purchases')}
                            className="admin-btn admin-btn--sm admin-btn-soft-emerald--plain"
                          >
                            <ShoppingCart size={14} />
                            <span>Restock Now</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={7} className="admin-table-empty">
                      <div className="admin-table-empty-inner">
                        <CheckCircle2 size={32} strokeWidth={1.25} style={{ color: 'var(--adm-emerald-500)' }} />
                        <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--adm-text-700)' }}>Healthy Stock Levels</p>
                        <p style={{ fontSize: '11px', color: 'var(--adm-text-400)' }}>
                          All pharmaceutical formulations currently exceed their minimum reorder thresholds.
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            page={medPage}
            totalPages={totalMedPages}
            totalItems={totalMedicines}
            pageSize={medPageSize}
            onPageChange={setMedPage}
          />
        </div>
      ) : (
        <div className="admin-card admin-card--table">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Severity</th>
                  <th>Medicine Item</th>
                  <th>Alert Type</th>
                  <th>Message & Details</th>
                  <th>Triggered Date</th>
                  <th className="admin-th-center">Resolution State</th>
                  <th className="admin-th-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="admin-table-loading">
                      <div className="admin-table-empty-inner">
                        <div className="admin-spinner admin-spinner--emerald" />
                        <span style={{ fontWeight: 500 }}>Loading stock deficit alert history...</span>
                      </div>
                    </td>
                  </tr>
                ) : alertRecords.length > 0 ? (
                  alertRecords.map((alert) => (
                    <tr key={alert.id}>
                      <td>
                        <Badge variant={alert.severity === 'critical' ? 'critical' : 'warning'}>
                          {alert.severity.toUpperCase()}
                        </Badge>
                      </td>
                      <td>
                        <div className="admin-td-bold">
                          {alert.medicine_name || `Medicine #${alert.medicine_id}`}
                        </div>
                      </td>
                      <td style={{ textTransform: 'uppercase', fontWeight: 600, fontSize: '10px', color: 'var(--adm-text-600)' }}>
                        {alert.alert_type.replace('_', ' ')}
                      </td>
                      <td style={{ maxWidth: '28rem' }}>
                        <p style={{ color: 'var(--adm-text-800)', lineHeight: 1.5 }}>{alert.message}</p>
                      </td>
                      <td className="admin-td-mono" style={{ color: 'var(--adm-text-500)', fontSize: '11px' }}>
                        {new Date(alert.created_at).toLocaleDateString([], {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="admin-td-center">
                        {alert.is_resolved ? (
                          <div className="admin-pill-status admin-pill-status--resolved">
                            <CheckCircle2 size={12} />
                            <span>RESOLVED</span>
                          </div>
                        ) : (
                          <div className="admin-pill-status admin-pill-status--active">
                            <AlertTriangle size={12} />
                            <span>ACTIVE</span>
                          </div>
                        )}
                        {alert.resolved_at && (
                          <div style={{ fontSize: '9px', color: 'var(--adm-text-400)', marginTop: '0.125rem' }}>
                            {new Date(alert.resolved_at).toLocaleDateString()}
                          </div>
                        )}
                      </td>
                      <td className="admin-td-right">
                        {!alert.is_resolved ? (
                          <button
                            onClick={() => handleResolve(alert.id)}
                            className="admin-btn admin-btn--sm admin-btn-soft-emerald--plain"
                          >
                            <CheckCircle2 size={12} />
                            <span>Acknowledge</span>
                          </button>
                        ) : (
                          <span className="admin-td-sub" style={{ color: 'var(--adm-text-400)', fontStyle: 'italic' }}>
                            Archived
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="admin-table-empty">
                      <div className="admin-table-empty-inner">
                        <CheckCircle2 size={32} strokeWidth={1.25} style={{ color: 'var(--adm-emerald-500)' }} />
                        <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--adm-text-700)' }}>No Alert Records Found</p>
                        <p style={{ fontSize: '11px', color: 'var(--adm-text-400)' }}>
                          There are currently no active or historical stock deficit alerts matching this filter.
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            page={alertPage}
            totalPages={totalAlertPages}
            totalItems={totalAlerts}
            pageSize={alertPageSize}
            onPageChange={setAlertPage}
          />
        </div>
      )}
    </div>
  );
}
