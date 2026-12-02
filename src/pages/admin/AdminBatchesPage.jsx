import React, { useState, useEffect } from 'react';
import {
  getBatches,
  createBatch,
  updateBatch,
  getMedicines,
  getSuppliers
} from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/common/Modal';
import Pagination from '../../components/common/Pagination';
import Badge from '../../components/common/Badge';
import {
  Boxes,
  Search,
  Plus,
  Edit2,
  RefreshCw
} from 'lucide-react';

export default function BatchesPage() {
  const { showToast } = useToast();

  const [batches, setBatches] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(15);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(''); // 'available', 'near_expiry', 'expired', 'out_of_stock'
  const [selectedMedicineId, setSelectedMedicineId] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBatch, setEditingBatch] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    medicine_id: '',
    batch_number: '',
    supplier_id: '',
    manufacturing_date: '',
    expiry_date: '',
    purchase_price: '',
    selling_price: '',
    initial_quantity: 100,
    available_quantity: 100,
  });

  const fetchDropdownData = async () => {
    try {
      const [medRes, supRes] = await Promise.all([
        getMedicines({ page_size: 150, is_active: true }),
        getSuppliers({ page_size: 100, is_active: true })
      ]);
      setMedicines(medRes.items || []);
      setSuppliers(supRes.items || []);
    } catch {
      showToast('Error loading medicines or suppliers', 'error');
    }
  };

  const fetchBatchesList = async () => {
    setIsLoading(true);
    try {
      const params = {
        page,
        page_size: pageSize,
        search: search.trim() || undefined,
        status_filter: statusFilter || undefined,
        medicine_id: selectedMedicineId ? Number(selectedMedicineId) : undefined,
      };
      const res = await getBatches(params);
      setBatches(res.items || []);
      setTotalItems(res.total || 0);
    } catch {
      showToast('Error loading batch inventory', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDropdownData();
  }, []);

  useEffect(() => {
    fetchBatchesList();
  }, [page, search, statusFilter, selectedMedicineId]);

  const handleOpenAddModal = () => {
    setEditingBatch(null);
    setFormData({
      medicine_id: medicines[0]?.id ? String(medicines[0].id) : '',
      batch_number: '',
      supplier_id: suppliers[0]?.id ? String(suppliers[0].id) : '',
      manufacturing_date: '',
      expiry_date: '',
      purchase_price: '',
      selling_price: '',
      initial_quantity: 100,
      available_quantity: 100,
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (batch) => {
    setEditingBatch(batch);
    setFormData({
      medicine_id: String(batch.medicine_id),
      batch_number: batch.batch_number,
      supplier_id: batch.supplier_id ? String(batch.supplier_id) : '',
      manufacturing_date: batch.manufacturing_date || '',
      expiry_date: batch.expiry_date,
      purchase_price: String(batch.purchase_price),
      selling_price: String(batch.selling_price),
      initial_quantity: batch.initial_quantity,
      available_quantity: batch.available_quantity,
    });
    setIsModalOpen(true);
  };

  const handleSaveBatch = async (e) => {
    e.preventDefault();
    if (!formData.medicine_id || !formData.batch_number.trim() || !formData.expiry_date) {
      showToast('Medicine, Batch number, and Expiry date are mandatory.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingBatch) {
        await updateBatch(editingBatch.id, {
          supplier_id: formData.supplier_id ? Number(formData.supplier_id) : null,
          manufacturing_date: formData.manufacturing_date || null,
          expiry_date: formData.expiry_date,
          purchase_price: Number(formData.purchase_price),
          selling_price: Number(formData.selling_price),
          available_quantity: Number(formData.available_quantity),
        });
        showToast(`Batch '${formData.batch_number}' updated successfully!`, 'success');
      } else {
        await createBatch({
          medicine_id: Number(formData.medicine_id),
          batch_number: formData.batch_number.trim().toUpperCase(),
          supplier_id: formData.supplier_id ? Number(formData.supplier_id) : null,
          manufacturing_date: formData.manufacturing_date || null,
          expiry_date: formData.expiry_date,
          purchase_price: Number(formData.purchase_price),
          selling_price: Number(formData.selling_price),
          initial_quantity: Number(formData.initial_quantity),
          available_quantity: Number(formData.available_quantity),
        });
        showToast(`Batch '${formData.batch_number}' recorded into inventory!`, 'success');
      }
      setIsModalOpen(false);
      fetchBatchesList();
    } catch (err) {
      showToast(err.response?.data?.detail || 'Failed to save batch.', 'error');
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
              Batch Tracking
            </span>
            <span className="admin-kicker-dot">•</span>
            <span className="admin-kicker-meta">{totalItems} Active Batches Tracked</span>
          </div>
          <h1 className="admin-page-title">
            Batch-Level Inventory & Expiry Tracking
          </h1>
          <p className="admin-page-desc">
            Every medicine tracks individual batches, manufacturing dates, expiration dates, and FEFO priorities.
          </p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="admin-btn admin-btn-primary"
        >
          <Plus size={14} />
          <span>Add New Batch</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="admin-filter-bar">
        <div className="admin-search-wrap">
          <Search size={16} className="admin-search-icon" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by batch number or medicine name..."
            className="admin-input-search"
          />
        </div>

        <div className="admin-filter-col-md">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="admin-filter-select"
            style={{ fontWeight: 500 }}
          >
            <option value="">All Expiry Statuses</option>
            <option value="available">Available (In-Stock)</option>
            <option value="near_expiry">Near-Expiry (&lt;90 Days)</option>
            <option value="expired">Expired Batches</option>
            <option value="out_of_stock">Out of Stock (0 Units)</option>
          </select>
        </div>

        <div className="admin-filter-col-md">
          <select
            value={selectedMedicineId}
            onChange={(e) => {
              setSelectedMedicineId(e.target.value);
              setPage(1);
            }}
            className="admin-filter-select"
          >
            <option value="">All Medicines</option>
            {medicines.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={fetchBatchesList}
          title="Refresh List"
          className="admin-icon-btn admin-icon-btn--refresh"
        >
          <RefreshCw size={16} className={isLoading ? 'admin-spin' : ''} />
        </button>
      </div>

      {/* Batches Table */}
      <div className="admin-card admin-card--table">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Batch Number</th>
                <th>Medicine Form</th>
                <th>Supplier</th>
                <th>Mfg Date</th>
                <th>Expiry Date</th>
                <th className="admin-th-center">Remaining Stock</th>
                <th className="admin-th-right">Pricing (Buy / Sell)</th>
                <th className="admin-th-center">Expiry Health</th>
                <th className="admin-th-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={9} className="admin-table-loading">
                    <div className="admin-table-empty-inner">
                      <div className="admin-spinner admin-spinner--emerald" />
                      <span style={{ fontWeight: 500 }}>Loading batch records...</span>
                    </div>
                  </td>
                </tr>
              ) : batches.length > 0 ? (
                batches.map((batch) => {
                  const daysLeft = batch.days_until_expiry;
                  return (
                    <tr key={batch.id}>
                      <td>
                        <span className="admin-code-chip">
                          {batch.batch_number}
                        </span>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--adm-text-900)' }}>
                          {medicines.find((m) => m.id === batch.medicine_id)?.name || `Medicine #${batch.medicine_id}`}
                        </div>
                      </td>
                      <td style={{ color: 'var(--adm-text-600)' }}>
                        {batch.supplier?.name || 'Direct / Unknown'}
                      </td>
                      <td className="admin-td-mono" style={{ color: 'var(--adm-text-500)' }}>
                        {batch.manufacturing_date || '—'}
                      </td>
                      <td className="admin-td-mono" style={{ fontWeight: 600 }}>
                        <div className={batch.is_expired ? 'admin-text-rose' : batch.is_near_expiry ? 'admin-text-amber' : ''}>
                          {batch.expiry_date}
                        </div>
                        <div className="admin-td-sub--xs">
                          {daysLeft <= 0 ? 'Expired' : `${daysLeft} days remaining`}
                        </div>
                      </td>
                      <td className="admin-td-center">
                        <div className="admin-td-bold" style={{ fontSize: '0.875rem' }}>
                          {batch.available_quantity} / {batch.initial_quantity}
                        </div>
                        <div className="admin-progress-track">
                          <div
                            className={`admin-progress-fill ${batch.available_quantity === 0 ? 'admin-progress-fill--empty' : ''}`}
                            style={{
                              width: `${Math.min(100, (batch.available_quantity / (batch.initial_quantity || 1)) * 100)}%`,
                            }}
                          />
                        </div>
                      </td>
                      <td className="admin-td-right admin-td-mono">
                        <div className="admin-td-bold">₹{Number(batch.selling_price).toFixed(2)}</div>
                        <div className="admin-td-sub--xs">Cost: ₹{Number(batch.purchase_price).toFixed(2)}</div>
                      </td>
                      <td className="admin-td-center">
                        {batch.is_expired ? (
                          <Badge variant="critical">Expired</Badge>
                        ) : batch.is_near_expiry ? (
                          <Badge variant="warning">Near Expiry</Badge>
                        ) : batch.available_quantity === 0 ? (
                          <Badge variant="default">Depleted</Badge>
                        ) : (
                          <Badge variant="success">Active</Badge>
                        )}
                      </td>
                      <td className="admin-td-right">
                        <button
                          onClick={() => handleOpenEditModal(batch)}
                          title="Edit Batch / Adjust Quantity"
                          className="admin-icon-btn admin-icon-btn--edit"
                        >
                          <Edit2 size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={9} className="admin-table-empty">
                    <div className="admin-table-empty-inner">
                      <Boxes size={32} strokeWidth={1.25} style={{ color: 'var(--adm-text-300)' }} />
                      <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--adm-text-700)' }}>
                        No batches match the filters
                      </p>
                      <p style={{ fontSize: '11px', color: 'var(--adm-text-400)' }}>
                        Check your filters or add a new batch to this medicine.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <Pagination
          page={page}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={pageSize}
          onPageChange={setPage}
        />
      </div>

      {/* Add / Edit Batch Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingBatch ? 'Adjust Batch Details' : 'Record New Batch'}
        subtitle="Manage batch lot number, manufacturing date, and expiration timeline"
      >
        <form onSubmit={handleSaveBatch} className="admin-stack-lg">
          <div className="admin-form-grid-2">
            <div>
              <label className="admin-label">Medicine *</label>
              <select
                required
                disabled={!!editingBatch}
                value={formData.medicine_id}
                onChange={(e) => setFormData({ ...formData, medicine_id: e.target.value })}
                className="admin-select"
              >
                <option value="">Select Medicine</option>
                {medicines.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="admin-label">Batch Number (Lot ID) *</label>
              <input
                type="text"
                required
                disabled={!!editingBatch}
                value={formData.batch_number}
                onChange={(e) => setFormData({ ...formData, batch_number: e.target.value })}
                placeholder="e.g. LOT-2026-X1"
                className="admin-input admin-input--mono"
              />
            </div>
          </div>

          <div className="admin-form-grid-3">
            <div>
              <label className="admin-label">Supplier</label>
              <select
                value={formData.supplier_id}
                onChange={(e) => setFormData({ ...formData, supplier_id: e.target.value })}
                className="admin-select"
              >
                <option value="">Select Supplier (Optional)</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="admin-label">Mfg Date</label>
              <input
                type="date"
                value={formData.manufacturing_date}
                onChange={(e) => setFormData({ ...formData, manufacturing_date: e.target.value })}
                className="admin-input"
              />
            </div>
            <div>
              <label className="admin-label">Expiry Date *</label>
              <input
                type="date"
                required
                value={formData.expiry_date}
                onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
                className="admin-input"
              />
            </div>
          </div>

          <div className="admin-form-grid-4">
            <div>
              <label className="admin-label">Purchase Price (₹) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={formData.purchase_price}
                onChange={(e) => setFormData({ ...formData, purchase_price: e.target.value })}
                placeholder="0.00"
                className="admin-input"
              />
            </div>
            <div>
              <label className="admin-label">Selling Price (₹) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={formData.selling_price}
                onChange={(e) => setFormData({ ...formData, selling_price: e.target.value })}
                placeholder="0.00"
                className="admin-input"
              />
            </div>
            <div>
              <label className="admin-label">Initial Qty *</label>
              <input
                type="number"
                min="1"
                required
                disabled={!!editingBatch}
                value={formData.initial_quantity}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    initial_quantity: Number(e.target.value),
                    available_quantity: Number(e.target.value),
                  })
                }
                className="admin-input"
              />
            </div>
            <div>
              <label className="admin-label">Available Qty *</label>
              <input
                type="number"
                min="0"
                required
                value={formData.available_quantity}
                onChange={(e) => setFormData({ ...formData, available_quantity: Number(e.target.value) })}
                className="admin-input"
              />
            </div>
          </div>

          <div className="admin-form-actions">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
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
                <span>Save Batch</span>
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
