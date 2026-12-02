import React, { useState, useEffect } from 'react';
import { getAlerts, scanAlerts, resolveAlert } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Pagination from '../../components/common/Pagination';
import Badge from '../../components/common/Badge';
import {
  CalendarClock,
  Skull,
  RefreshCw,
  CheckCircle2,
  Clock
} from 'lucide-react';

export default function ExpiryAlertsPage() {
  const { showToast } = useToast();

  const [alerts, setAlerts] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(15);
  const [selectedFilter, setSelectedFilter] = useState(''); // '', 'expired', 'near_expiry'
  const [isResolvedFilter, setIsResolvedFilter] = useState('false');
  const [nearExpiryDays, setNearExpiryDays] = useState(90);
  const [isLoading, setIsLoading] = useState(true);
  const [isScanning, setIsScanning] = useState(false);

  const [metrics, setMetrics] = useState({
    expired: 0,
    nearExpiry: 0,
    resolved: 0
  });

  const fetchExpiryAlerts = async () => {
    setIsLoading(true);
    try {
      const params = {
        page,
        page_size: pageSize,
        alert_type: selectedFilter || undefined,
        is_resolved: isResolvedFilter === 'all' ? undefined : isResolvedFilter === 'true',
      };
      const res = await getAlerts(params);
      const expiryOnly = (res.items || []).filter(
        (a) => a.alert_type === 'near_expiry' || a.alert_type === 'expired'
      );
      setAlerts(expiryOnly);
      setTotalItems(res.total || 0);

      const expCount = expiryOnly.filter(a => a.alert_type === 'expired' && !a.is_resolved).length;
      const nearCount = expiryOnly.filter(a => a.alert_type === 'near_expiry' && !a.is_resolved).length;
      const resCount = expiryOnly.filter(a => a.is_resolved).length;
      setMetrics({ expired: expCount, nearExpiry: nearCount, resolved: resCount });
    } catch {
      showToast('Error loading expiry alerts', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchExpiryAlerts();
  }, [page, selectedFilter, isResolvedFilter]);

  const handleScan = async () => {
    setIsScanning(true);
    try {
      const res = await scanAlerts(Number(nearExpiryDays));
      showToast(
        `Scan complete (${nearExpiryDays}d threshold): ${res.new_alerts_registered} new alerts registered. Total active: ${res.total_active_alerts}.`,
        'success'
      );
      fetchExpiryAlerts();
    } catch {
      showToast('Scan execution failed.', 'error');
    } finally {
      setIsScanning(false);
    }
  };

  const handleResolve = async (id) => {
    try {
      await resolveAlert(id);
      showToast('Alert marked as resolved / quarantined.', 'success');
      fetchExpiryAlerts();
    } catch {
      showToast('Failed to resolve alert.', 'error');
    }
  };

  const totalPages = Math.ceil(totalItems / pageSize);

  return (
    <div className="admin-page">
      {/* Header */}
      <div className="admin-hero-banner">
        <div>
          <div className="admin-hero-kicker">
            <span className="admin-kicker-pill admin-kicker-pill--rose">
              Quality Assurance
            </span>
            <span className="admin-kicker-dot">•</span>
            <span className="admin-kicker-meta">Automated Expiry Surveillance</span>
          </div>
          <h1 className="admin-page-title">
            Medicine Expiry & Quarantine Management
          </h1>
          <p className="admin-page-desc">
            Identify near-expiry inventory approaching your configured shelf-life threshold and quarantine expired batches to prevent sales.
          </p>
        </div>

        <div className="admin-hero-actions">
          <div className="admin-select-pill">
            <Clock size={14} className="admin-text-muted" />
            <span className="admin-text-muted" style={{ fontSize: '0.75rem', fontWeight: 500 }}>Threshold:</span>
            <select
              value={nearExpiryDays}
              onChange={(e) => setNearExpiryDays(Number(e.target.value))}
              className="admin-select-inline"
            >
              <option value={30}>30 Days (Urgent)</option>
              <option value={60}>60 Days (2 Months)</option>
              <option value={90}>90 Days (Quarterly)</option>
              <option value={180}>180 Days (Half-Year)</option>
              <option value={365}>365 Days (1 Year)</option>
            </select>
          </div>

          <button
            onClick={handleScan}
            disabled={isScanning}
            className="admin-btn admin-btn-primary"
          >
            <RefreshCw size={14} className={isScanning ? 'admin-spin' : ''} />
            <span>Scan Batches Now</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="admin-grid-3">
        <div className="admin-alert-tile admin-alert-tile--rose">
          <div className="admin-tile-left">
            <div className="admin-tile-icon admin-tile-icon--sm admin-tile-icon--rose">
              <Skull size={20} />
            </div>
            <div>
              <div className="admin-tile-val admin-tile-val--rose">{metrics.expired}</div>
              <div className="admin-tile-label admin-tile-label--upper admin-tile-label--rose">
                Expired (Quarantine Required)
              </div>
            </div>
          </div>
          <span className="admin-tile-tag admin-tile-tag--rose">Critical</span>
        </div>

        <div className="admin-alert-tile admin-alert-tile--amber">
          <div className="admin-tile-left">
            <div className="admin-tile-icon admin-tile-icon--sm admin-tile-icon--amber">
              <CalendarClock size={20} />
            </div>
            <div>
              <div className="admin-tile-val admin-tile-val--amber">{metrics.nearExpiry}</div>
              <div className="admin-tile-label admin-tile-label--upper admin-tile-label--amber">
                Near Expiry (&lt;{nearExpiryDays} Days)
              </div>
            </div>
          </div>
          <span className="admin-tile-tag admin-tile-tag--amber">Action Needed</span>
        </div>

        <div className="admin-alert-tile admin-alert-tile--emerald">
          <div className="admin-tile-left">
            <div className="admin-tile-icon admin-tile-icon--sm admin-tile-icon--emerald">
              <CheckCircle2 size={20} />
            </div>
            <div>
              <div className="admin-tile-val admin-tile-val--emerald">{metrics.resolved}</div>
              <div className="admin-tile-label admin-tile-label--upper admin-tile-label--emerald">
                Resolved / Quarantined
              </div>
            </div>
          </div>
          <span className="admin-tile-tag admin-tile-tag--emerald">Audited</span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="admin-filter-bar admin-filter-bar--row" style={{ justifyContent: 'flex-start' }}>
        <div className="admin-filter-col-md">
          <select
            value={selectedFilter}
            onChange={(e) => {
              setSelectedFilter(e.target.value);
              setPage(1);
            }}
            className="admin-filter-select"
          >
            <option value="">All Expiry Alerts</option>
            <option value="near_expiry">Near Expiry Only</option>
            <option value="expired">Expired Batches Only</option>
          </select>
        </div>

        <div className="admin-filter-col-sm">
          <select
            value={isResolvedFilter}
            onChange={(e) => {
              setIsResolvedFilter(e.target.value);
              setPage(1);
            }}
            className="admin-filter-select"
          >
            <option value="false">Active Alerts Only</option>
            <option value="true">Resolved / Quarantined</option>
            <option value="all">All Alerts</option>
          </select>
        </div>
      </div>

      {/* Alerts Table */}
      <div className="admin-card admin-card--table">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Severity</th>
                <th>Alert Type</th>
                <th>Target Medicine & Batch</th>
                <th>Alert Message / Action</th>
                <th className="admin-th-center">Detected On</th>
                <th className="admin-th-center">Status</th>
                <th className="admin-th-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="admin-table-loading">
                    <div className="admin-table-empty-inner">
                      <div className="admin-spinner admin-spinner--emerald" />
                      <span style={{ fontWeight: 500 }}>Scanning for expiry alerts...</span>
                    </div>
                  </td>
                </tr>
              ) : alerts.length > 0 ? (
                alerts.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <Badge variant={a.severity === 'critical' ? 'critical' : 'warning'}>
                        {a.severity}
                      </Badge>
                    </td>
                    <td style={{ fontWeight: 700, textTransform: 'uppercase', color: 'var(--adm-text-800)' }}>
                      {a.alert_type.replace('_', ' ')}
                    </td>
                    <td>
                      <div className="admin-td-bold">{a.medicine_name || `Medicine #${a.medicine_id}`}</div>
                      {a.batch_number && (
                        <div className="admin-td-sub admin-td-mono">Lot #{a.batch_number}</div>
                      )}
                    </td>
                    <td style={{ color: 'var(--adm-text-700)', maxWidth: '28rem', lineHeight: 1.6 }}>
                      {a.message}
                    </td>
                    <td className="admin-td-center" style={{ color: 'var(--adm-text-500)' }}>
                      {new Date(a.created_at).toLocaleDateString()}
                    </td>
                    <td className="admin-td-center">
                      <Badge variant={a.is_resolved ? 'success' : 'default'}>
                        {a.is_resolved ? 'Resolved' : 'Active'}
                      </Badge>
                    </td>
                    <td className="admin-td-right">
                      {!a.is_resolved ? (
                        <button
                          onClick={() => handleResolve(a.id)}
                          className="admin-btn-soft-emerald--plain"
                        >
                          Quarantine / Resolve
                        </button>
                      ) : (
                        <span className="admin-td-sub" style={{ color: 'var(--adm-text-400)', fontWeight: 500 }}>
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
                      <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--adm-text-700)' }}>No active expiry alerts</p>
                      <p style={{ fontSize: '11px', color: 'var(--adm-text-400)' }}>
                        All medicine batches are within normal shelf-life parameters.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          page={page}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={pageSize}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
