import React, { useState, useEffect } from 'react';
import {
  getSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier,
  getSupplierPerformance
} from '../../services/api';
import { getStoredUser } from '../../services/authService';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Pagination from '../../components/common/Pagination';
import Badge from '../../components/common/Badge';
import {
  Truck,
  Search,
  Plus,
  Phone,
  Mail,
  TrendingUp,
  Edit2,
  Trash2,
  RefreshCw
} from 'lucide-react';

export default function SuppliersPage() {
  const isAdmin = getStoredUser()?.role === 'admin';
  const { showToast } = useToast();

  const [suppliers, setSuppliers] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(15);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Modals
  const [isAddEditModalOpen, setIsAddEditModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [performanceTarget, setPerformanceTarget] = useState(null);
  const [performanceData, setPerformanceData] = useState(null);
  const [deleteConfirmTarget, setDeleteConfirmTarget] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    contact_person: '',
    email: '',
    phone: '',
    address: '',
  });

  const fetchSuppliersList = async () => {
    setIsLoading(true);
    try {
      const params = {
        page,
        page_size: pageSize,
        search: search.trim() || undefined,
      };
      const res = await getSuppliers(params);
      setSuppliers(res.items || []);
      setTotalItems(res.total || 0);
    } catch {
      showToast('Error loading suppliers directory', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliersList();
  }, [page, search]);

  const handleOpenAdd = () => {
    setEditingSupplier(null);
    setFormData({
      name: '',
      contact_person: '',
      email: '',
      phone: '',
      address: '',
    });
    setIsAddEditModalOpen(true);
  };

  const handleOpenEdit = (sup) => {
    setEditingSupplier(sup);
    setFormData({
      name: sup.name,
      contact_person: sup.contact_person || '',
      email: sup.email || '',
      phone: sup.phone,
      address: sup.address || '',
    });
    setIsAddEditModalOpen(true);
  };

  const handleOpenPerformance = async (sup) => {
    setPerformanceTarget(sup);
    setPerformanceData(null);
    try {
      const data = await getSupplierPerformance(sup.id);
      setPerformanceData(data);
    } catch {
      showToast('Error fetching supplier performance metrics.', 'error');
    }
  };

  const handleSaveSupplier = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim()) {
      showToast('Supplier Name and Phone number are required.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        name: formData.name.trim(),
        contact_person: formData.contact_person.trim() || null,
        email: formData.email.trim() || null,
        phone: formData.phone.trim(),
        address: formData.address.trim() || null,
      };

      if (editingSupplier) {
        await updateSupplier(editingSupplier.id, payload);
        showToast(`Supplier '${formData.name}' updated!`, 'success');
      } else {
        await createSupplier(payload);
        showToast(`Supplier '${formData.name}' registered!`, 'success');
      }
      setIsAddEditModalOpen(false);
      fetchSuppliersList();
    } catch (err) {
      showToast(err.response?.data?.detail || 'Failed to save supplier.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirmTarget) return;
    setIsSubmitting(true);
    try {
      const res = await deleteSupplier(deleteConfirmTarget.id);
      showToast(res.message, 'success');
      setDeleteConfirmTarget(null);
      fetchSuppliersList();
    } catch (err) {
      showToast(err.response?.data?.detail || 'Failed to delete supplier.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalPages = Math.ceil(totalItems / pageSize);

  return (
    <div className="admin-page">
      {/* Header */}
      <div className="admin-hero-banner">
        <div>
          <div className="admin-hero-kicker">
            <span className="admin-kicker-pill admin-kicker-pill--emerald">
              Procurement Directory
            </span>
            <span className="admin-kicker-dot">•</span>
            <span className="admin-kicker-meta">{totalItems} Registered Vendors</span>
          </div>
          <h1 className="admin-page-title">
            Supplier Management
          </h1>
          <p className="admin-page-desc">
            Manage pharmaceutical distributors, sales representatives, contact records, and procurement spend.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="admin-btn admin-btn-primary"
        >
          <Plus size={14} />
          <span>Add New Supplier</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="admin-filter-bar admin-filter-bar--row">
        <div className="admin-search-wrap">
          <Search size={16} className="admin-search-icon" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search suppliers by name, representative, phone, or email address..."
            className="admin-input-search"
          />
        </div>
        <button
          onClick={fetchSuppliersList}
          title="Refresh List"
          className="admin-icon-btn admin-icon-btn--refresh"
        >
          <RefreshCw size={16} className={isLoading ? 'admin-spin' : ''} />
        </button>
      </div>

      {/* Suppliers Table */}
      <div className="admin-card admin-card--table">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Supplier Name</th>
                <th>Contact Person</th>
                <th>Phone Number</th>
                <th>Email Address</th>
                <th>Address / Facility</th>
                <th className="admin-th-center">Status</th>
                <th className="admin-th-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="admin-table-loading">
                    <div className="admin-table-empty-inner">
                      <div className="admin-spinner admin-spinner--emerald" />
                      <span style={{ fontWeight: 500 }}>Loading suppliers directory...</span>
                    </div>
                  </td>
                </tr>
              ) : suppliers.length > 0 ? (
                suppliers.map((sup) => (
                  <tr key={sup.id}>
                    <td>
                      <div className="admin-td-bold">{sup.name}</div>
                    </td>
                    <td style={{ color: 'var(--adm-text-700)', fontWeight: 500 }}>
                      {sup.contact_person || '—'}
                    </td>
                    <td className="admin-td-mono" style={{ color: 'var(--adm-text-700)' }}>
                      <div className="admin-flex-center" style={{ gap: '0.375rem' }}>
                        <Phone size={12} className="admin-text-light" />
                        <span>{sup.phone}</span>
                      </div>
                    </td>
                    <td style={{ color: 'var(--adm-text-600)' }}>
                      {sup.email ? (
                        <div className="admin-flex-center" style={{ gap: '0.375rem' }}>
                          <Mail size={12} className="admin-text-light" />
                          <span>{sup.email}</span>
                        </div>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td style={{ color: 'var(--adm-text-500)', maxWidth: '20rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {sup.address || '—'}
                    </td>
                    <td className="admin-td-center">
                      <Badge variant={sup.is_active ? 'success' : 'default'}>
                        {sup.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="admin-td-right">
                      <div className="admin-flex-end">
                        <button
                          onClick={() => handleOpenPerformance(sup)}
                          title="View Spend & Batch Metrics"
                          className="admin-icon-btn admin-icon-btn--info"
                        >
                          <TrendingUp size={14} />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(sup)}
                          title="Edit Supplier"
                          className="admin-icon-btn admin-icon-btn--edit"
                        >
                          <Edit2 size={14} />
                        </button>
                        {isAdmin && (
                          <button
                            onClick={() => setDeleteConfirmTarget(sup)}
                            title="Delete or Deactivate"
                            className="admin-icon-btn admin-icon-btn--delete"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="admin-table-empty">
                    <div className="admin-table-empty-inner">
                      <Truck size={32} strokeWidth={1.25} style={{ color: 'var(--adm-text-300)' }} />
                      <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--adm-text-700)' }}>No suppliers found</p>
                      <p style={{ fontSize: '11px', color: 'var(--adm-text-400)' }}>
                        Click "Add New Supplier" to create your first vendor record.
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

      {/* Add / Edit Supplier Modal */}
      <Modal
        isOpen={isAddEditModalOpen}
        onClose={() => setIsAddEditModalOpen(false)}
        title={editingSupplier ? 'Edit Supplier' : 'Register New Supplier'}
        subtitle="Maintain vendor contact details and official addresses"
      >
        <form onSubmit={handleSaveSupplier} className="admin-stack-lg">
          <div>
            <label className="admin-label">Supplier / Company Name *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Apex Global Pharmaceuticals Ltd"
              className="admin-input"
            />
          </div>

          <div className="admin-form-grid-2">
            <div>
              <label className="admin-label">Contact Representative Name</label>
              <input
                type="text"
                value={formData.contact_person}
                onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })}
                placeholder="e.g. Dr. Sarah Jenkins"
                className="admin-input"
              />
            </div>
            <div>
              <label className="admin-label">Phone Number *</label>
              <input
                type="text"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="e.g. +1-800-555-0199"
                className="admin-input admin-input--mono"
              />
            </div>
          </div>

          <div>
            <label className="admin-label">Email Address</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="e.g. orders@apexpharma.com"
              className="admin-input"
            />
          </div>

          <div>
            <label className="admin-label">Physical / Dispatch Address</label>
            <textarea
              rows="2"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="Warehouse address, Suite, City..."
              className="admin-textarea"
            />
          </div>

          <div className="admin-form-actions">
            <button
              type="button"
              onClick={() => setIsAddEditModalOpen(false)}
              className="admin-btn admin-btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="admin-btn admin-btn-primary"
            >
              {isSubmitting ? (
                <div className="admin-spinner" />
              ) : (
                <span>Save Supplier</span>
              )}
            </button>
          </div>
        </form>
      </Modal>

      {/* Supplier Performance Metrics Modal */}
      <Modal
        isOpen={!!performanceTarget}
        onClose={() => setPerformanceTarget(null)}
        title="Supplier Performance Analysis"
        subtitle={performanceTarget ? performanceTarget.name : ''}
        maxWidth="max-w-lg"
      >
        {performanceData ? (
          <div className="admin-stack-lg">
            <div className="admin-grid-2-tight" style={{ gap: '0.75rem' }}>
              <div className="admin-form-box">
                <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--adm-text-500)' }}>
                  Total Purchase Spend
                </div>
                <div className="admin-td-bold admin-td-mono" style={{ fontSize: '1.25rem', marginTop: '0.25rem' }}>
                  ₹{Number(performanceData.total_spend).toFixed(2)}
                </div>
              </div>
              <div className="admin-form-box">
                <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--adm-text-500)' }}>
                  Invoices Processed
                </div>
                <div className="admin-td-bold" style={{ fontSize: '1.25rem', marginTop: '0.25rem' }}>
                  {performanceData.total_invoices} Invoices
                </div>
              </div>
            </div>

            <div className="admin-grid-2-tight" style={{ gap: '0.75rem' }}>
              <div className="admin-form-box">
                <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--adm-text-500)' }}>
                  Batches Supplied
                </div>
                <div className="admin-td-bold" style={{ fontSize: '1rem', marginTop: '0.25rem' }}>
                  {performanceData.total_supplied_batches} Batches
                </div>
              </div>
              <div className="admin-form-box">
                <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--adm-text-500)' }}>
                  Active Stock Batches
                </div>
                <div className="admin-td-bold admin-text-emerald" style={{ fontSize: '1rem', marginTop: '0.25rem' }}>
                  {performanceData.active_stock_batches} Batches
                </div>
              </div>
            </div>

            <div className="admin-form-actions">
              <button
                onClick={() => setPerformanceTarget(null)}
                className="admin-btn admin-btn-secondary"
              >
                Close Analysis
              </button>
            </div>
          </div>
        ) : (
          <div className="admin-table-loading">Loading performance data...</div>
        )}
      </Modal>

      {/* Delete / Deactivate Confirm Dialog */}
      <ConfirmDialog
        isOpen={!!deleteConfirmTarget}
        onClose={() => setDeleteConfirmTarget(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Supplier"
        message={`Are you sure you want to remove '${deleteConfirmTarget?.name}'? If purchase orders or batches reference this supplier, it will be safely deactivated.`}
        confirmText="Confirm Deletion"
        isLoading={isSubmitting}
      />
    </div>
  );
}
