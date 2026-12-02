import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getPurchases,
  createPurchase,
  getMedicines,
  getSuppliers,
  getStockMovements
} from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/common/Modal';
import Pagination from '../../components/common/Pagination';
import Badge from '../../components/common/Badge';
import {
  ShoppingCart,
  Search,
  Plus,
  Trash2,
  Eye,
  RefreshCw,
  CheckCircle2,
  ShieldCheck,
  History,
  ArrowRight
} from 'lucide-react';

export default function PurchasesPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  // Active view tab: 'invoices' | 'movements'
  const [activeTab, setActiveTab] = useState('invoices');

  // Dropdown reference data
  const [medicines, setMedicines] = useState([]);
  const [suppliers, setSuppliers] = useState([]);

  // Purchases Invoices State
  const [purchases, setPurchases] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(15);
  const [search, setSearch] = useState('');
  const [selectedSupplier, setSelectedSupplier] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Stock Movements Ledger State
  const [movements, setMovements] = useState([]);
  const [totalMovements, setTotalMovements] = useState(0);
  const [movementsPage, setMovementsPage] = useState(1);
  const [movementsLoading, setMovementsLoading] = useState(false);

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewingPurchase, setViewingPurchase] = useState(null);
  const [verifiedResult, setVerifiedResult] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Multi-item Purchase Form State
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [supplierId, setSupplierId] = useState('');
  const [notes, setNotes] = useState('');
  const [purchaseItems, setPurchaseItems] = useState([
    {
      medicine_id: '',
      batch_number: '',
      manufacturing_date: '',
      expiry_date: '',
      quantity: 50,
      unit_cost: 5.00,
      selling_price: 9.00,
    },
  ]);

  const fetchDropdowns = async () => {
    try {
      const [medRes, supRes] = await Promise.all([
        getMedicines({ page_size: 200, is_active: true }),
        getSuppliers({ page_size: 100, is_active: true }),
      ]);
      setMedicines(medRes.items || []);
      setSuppliers(supRes.items || []);
    } catch {
      showToast('Error loading medicines or suppliers', 'error');
    }
  };

  const fetchPurchasesList = async () => {
    setIsLoading(true);
    try {
      const params = {
        page,
        page_size: pageSize,
        search: search.trim() || undefined,
        supplier_id: selectedSupplier ? Number(selectedSupplier) : undefined,
      };
      const res = await getPurchases(params);
      setPurchases(res.items || []);
      setTotalItems(res.total || 0);
    } catch {
      showToast('Error loading purchase records', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchStockMovements = async () => {
    setMovementsLoading(true);
    try {
      const res = await getStockMovements({
        page: movementsPage,
        page_size: 15,
        movement_type: 'purchase',
      });
      setMovements(res.items || []);
      setTotalMovements(res.total || 0);
    } catch {
      showToast('Error loading stock movement audit records', 'error');
    } finally {
      setMovementsLoading(false);
    }
  };

  useEffect(() => {
    fetchDropdowns();
  }, []);

  useEffect(() => {
    if (activeTab === 'invoices') {
      fetchPurchasesList();
    } else {
      fetchStockMovements();
    }
  }, [activeTab, page, search, selectedSupplier, movementsPage]);

  const handleOpenAdd = () => {
    const autoInv = `PO-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;
    setInvoiceNumber(autoInv);
    setSupplierId(suppliers[0]?.id ? String(suppliers[0].id) : '');
    setNotes('');
    setPurchaseItems([
      {
        medicine_id: medicines[0]?.id ? String(medicines[0].id) : '',
        batch_number: `LOT-${Math.floor(100 + Math.random() * 900)}`,
        manufacturing_date: new Date().toISOString().split('T')[0],
        expiry_date: '',
        quantity: 100,
        unit_cost: 5.00,
        selling_price: 9.00,
      },
    ]);
    setIsAddModalOpen(true);
  };

  const handleAddItemRow = () => {
    setPurchaseItems([
      ...purchaseItems,
      {
        medicine_id: medicines[0]?.id ? String(medicines[0].id) : '',
        batch_number: `LOT-${Math.floor(100 + Math.random() * 900)}`,
        manufacturing_date: new Date().toISOString().split('T')[0],
        expiry_date: '',
        quantity: 50,
        unit_cost: 5.00,
        selling_price: 9.00,
      },
    ]);
  };

  const handleRemoveItemRow = (idx) => {
    if (purchaseItems.length === 1) {
      showToast('A purchase must contain at least one medicine item.', 'warning');
      return;
    }
    setPurchaseItems(purchaseItems.filter((_, i) => i !== idx));
  };

  const handleItemChange = (idx, field, value) => {
    const updated = [...purchaseItems];
    updated[idx][field] = value;
    setPurchaseItems(updated);
  };

  const calculateTotalCost = () => {
    return purchaseItems.reduce((acc, itm) => {
      const q = Number(itm.quantity) || 0;
      const c = Number(itm.unit_cost) || 0;
      return acc + q * c;
    }, 0);
  };

  const handleSavePurchase = async (e) => {
    e.preventDefault();
    if (!invoiceNumber.trim() || !supplierId) {
      showToast('Invoice number and Supplier are required.', 'error');
      return;
    }

    const seenBatchKeys = new Set();
    for (let i = 0; i < purchaseItems.length; i++) {
      const itm = purchaseItems[i];
      if (!itm.medicine_id || !itm.batch_number.trim() || !itm.expiry_date) {
        showToast(`Item #${i + 1}: Please select Medicine, Batch lot, and Expiry Date.`, 'error');
        return;
      }
      if (Number(itm.quantity) <= 0 || Number(itm.unit_cost) < 0) {
        showToast(`Item #${i + 1}: Quantity must be > 0 and unit cost cannot be negative.`, 'error');
        return;
      }

      const key = `${itm.medicine_id}_${itm.batch_number.trim().toUpperCase()}`;
      if (seenBatchKeys.has(key)) {
        const med = medicines.find((m) => String(m.id) === String(itm.medicine_id));
        const medName = med ? med.name : `Medicine ID ${itm.medicine_id}`;
        showToast(
          `Duplicate Batch Error: Batch '${itm.batch_number.trim().toUpperCase()}' for '${medName}' is listed multiple times. Consolidate quantities into a single item.`,
          'error'
        );
        return;
      }
      seenBatchKeys.add(key);
    }

    setIsSubmitting(true);
    try {
      const payload = {
        invoice_number: invoiceNumber.trim(),
        supplier_id: Number(supplierId),
        notes: notes.trim() || null,
        items: purchaseItems.map((itm) => ({
          medicine_id: Number(itm.medicine_id),
          batch_number: itm.batch_number.trim().toUpperCase(),
          manufacturing_date: itm.manufacturing_date || null,
          expiry_date: itm.expiry_date,
          quantity: Number(itm.quantity),
          unit_cost: Number(itm.unit_cost),
          selling_price: Number(itm.selling_price),
        })),
      };

      const res = await createPurchase(payload);
      showToast(`Purchase invoice '${res.invoice_number}' recorded! Inventory verified.`, 'success');
      setIsAddModalOpen(false);

      if (res.verified_inventory && res.verified_inventory.length > 0) {
        setVerifiedResult({
          purchase: res,
          reconciled: res.verified_inventory,
        });
      }

      fetchPurchasesList();
    } catch (err) {
      showToast(err.response?.data?.detail || 'Failed to record purchase.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalPages = Math.ceil(totalItems / pageSize);
  const movementsTotalPages = Math.ceil(totalMovements / 15);

  return (
    <div className="admin-page">
      {/* Header Banner */}
      <div className="admin-hero-banner">
        <div>
          <div className="admin-hero-kicker">
            <span className="admin-kicker-pill admin-kicker-pill--emerald">
              Procurement & Inflow
            </span>
            <span className="admin-kicker-dot">•</span>
            <span className="admin-kicker-meta">Automated Inventory Verification Active</span>
          </div>
          <h1 className="admin-page-title">
            Purchase & Stock Inflow Management
          </h1>
          <p className="admin-page-desc">
            Log supplier deliveries, enforce duplicate batch validation, and track automatic inventory reconciliation.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="admin-btn admin-btn-primary"
        >
          <Plus size={14} />
          <span>Record New Purchase</span>
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="admin-tabs-underline">
        <button
          onClick={() => setActiveTab('invoices')}
          className={`admin-tab-line ${activeTab === 'invoices' ? 'is-active' : ''}`}
        >
          <ShoppingCart size={16} />
          <span>Purchase Invoices ({totalItems})</span>
        </button>
        <button
          onClick={() => setActiveTab('movements')}
          className={`admin-tab-line ${activeTab === 'movements' ? 'is-active' : ''}`}
        >
          <History size={16} />
          <span>Stock Inflow Movements ({totalMovements})</span>
        </button>
      </div>

      {/* TAB 1: PURCHASES INVOICES */}
      {activeTab === 'invoices' && (
        <div className="admin-stack-lg">
          {/* Search & Filter Bar */}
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
                placeholder="Search by invoice number or supplier name..."
                className="admin-input-search"
              />
            </div>

            <div className="admin-filter-col-md">
              <select
                value={selectedSupplier}
                onChange={(e) => {
                  setSelectedSupplier(e.target.value);
                  setPage(1);
                }}
                className="admin-filter-select"
              >
                <option value="">All Suppliers</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={fetchPurchasesList}
              title="Refresh List"
              className="admin-icon-btn admin-icon-btn--refresh"
            >
              <RefreshCw size={16} className={isLoading ? 'admin-spin' : ''} />
            </button>
          </div>

          {/* Purchases Table */}
          <div className="admin-card admin-card--table">
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Invoice #</th>
                    <th>Date Received</th>
                    <th>Supplier Vendor</th>
                    <th className="admin-th-center">Batches Ingested</th>
                    <th className="admin-th-right">Invoice Amount</th>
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
                          <span style={{ fontWeight: 500 }}>Loading purchase records...</span>
                        </div>
                      </td>
                    </tr>
                  ) : purchases.length > 0 ? (
                    purchases.map((po) => (
                      <tr key={po.id}>
                        <td>
                          <span className="admin-code-chip">
                            {po.invoice_number}
                          </span>
                        </td>
                        <td style={{ color: 'var(--adm-text-600)' }}>
                          {new Date(po.purchase_date).toLocaleDateString([], { dateStyle: 'medium' })}
                        </td>
                        <td style={{ fontWeight: 500, color: 'var(--adm-text-800)' }}>
                          {po.supplier?.name || `Supplier #${po.supplier_id}`}
                        </td>
                        <td className="admin-td-center" style={{ fontWeight: 700, color: 'var(--adm-text-700)' }}>
                          {po.items?.length || 0} Batches
                        </td>
                        <td className="admin-td-right admin-td-mono admin-td-bold" style={{ fontSize: '0.875rem' }}>
                          ₹{Number(po.total_amount).toFixed(2)}
                        </td>
                        <td className="admin-td-center">
                          <Badge variant={po.status === 'received' ? 'success' : 'default'}>
                            {po.status}
                          </Badge>
                        </td>
                        <td className="admin-td-right">
                          <button
                            onClick={() => setViewingPurchase(po)}
                            title="View Purchase Details"
                            className="admin-action-chip"
                          >
                            <Eye size={14} />
                            <span>Inspect</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="admin-table-empty">
                        <div className="admin-table-empty-inner">
                          <ShoppingCart size={32} strokeWidth={1.25} style={{ color: 'var(--adm-text-300)' }} />
                          <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--adm-text-700)' }}>
                            No purchase records found
                          </p>
                          <p style={{ fontSize: '11px', color: 'var(--adm-text-400)' }}>
                            Click "Record New Purchase" to log a supplier delivery.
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
      )}

      {/* TAB 2: AUDITED STOCK INFLOW MOVEMENTS */}
      {activeTab === 'movements' && (
        <div className="admin-card admin-card--table">
          <div
            className="admin-flex-between"
            style={{
              padding: '1rem',
              borderBottom: '1px solid var(--adm-border-soft)',
              backgroundColor: 'rgba(248, 250, 252, 0.5)',
            }}
          >
            <div>
              <h3 style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--adm-text-800)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Audited Stock Inflow Ledger
              </h3>
              <p className="admin-td-sub">
                Verified inventory additions recorded through purchase intakes.
              </p>
            </div>
            <button
              onClick={fetchStockMovements}
              className="admin-icon-btn admin-icon-btn--refresh"
            >
              <RefreshCw size={14} className={movementsLoading ? 'admin-spin' : ''} />
            </button>
          </div>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Movement Date</th>
                  <th>Medicine Item</th>
                  <th>Batch Lot #</th>
                  <th className="admin-th-center">Quantity In</th>
                  <th className="admin-th-center">Batch Balance After</th>
                  <th>Purchase Reference</th>
                </tr>
              </thead>
              <tbody>
                {movementsLoading ? (
                  <tr>
                    <td colSpan={6} className="admin-table-loading">
                      Loading stock audit movements...
                    </td>
                  </tr>
                ) : movements.length > 0 ? (
                  movements.map((mov) => (
                    <tr key={mov.id}>
                      <td style={{ color: 'var(--adm-text-600)' }}>
                        {new Date(mov.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                      </td>
                      <td className="admin-td-bold">
                        {mov.medicine?.name || `Medicine #${mov.medicine_id}`}
                      </td>
                      <td className="admin-td-mono" style={{ color: 'var(--adm-text-700)' }}>
                        {mov.batch?.batch_number || `Batch #${mov.batch_id}`}
                      </td>
                      <td className="admin-td-center">
                        <span className="admin-pill-delta">
                          +{mov.quantity}
                        </span>
                      </td>
                      <td className="admin-td-center" style={{ fontWeight: 700, color: 'var(--adm-text-800)' }}>
                        {mov.balance_after} units
                      </td>
                      <td className="admin-td-mono" style={{ color: 'var(--adm-text-600)' }}>
                        {mov.reference_id || 'PO-Direct'}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="admin-table-empty">
                      No stock inflow movements recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            page={movementsPage}
            totalPages={movementsTotalPages}
            totalItems={totalMovements}
            pageSize={15}
            onPageChange={setMovementsPage}
          />
        </div>
      )}

      {/* Multi-Item Purchase Creation Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Record Stock Purchase"
        subtitle="Ingest multi-medicine shipments, validate duplicate batches, and increment stock"
        maxWidth="max-w-4xl"
      >
        <form onSubmit={handleSavePurchase} className="admin-stack-xl">
          {/* Header Row */}
          <div className="admin-form-grid-3 admin-form-box">
            <div>
              <label className="admin-label">Purchase Invoice # *</label>
              <input
                type="text"
                required
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                placeholder="e.g. PO-20261115-001"
                className="admin-input admin-input--mono"
              />
            </div>
            <div>
              <label className="admin-label">Supplier Vendor *</label>
              <select
                required
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className="admin-select"
              >
                <option value="">Select Supplier</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="admin-label">Delivery Notes</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional delivery notes..."
                className="admin-input"
              />
            </div>
          </div>

          {/* Line Items Table */}
          <div>
            <div className="admin-flex-between" style={{ marginBottom: '0.5rem' }}>
              <h4 style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--adm-text-700)' }}>
                Shipment Line Items ({purchaseItems.length})
              </h4>
              <button
                type="button"
                onClick={handleAddItemRow}
                className="admin-btn admin-btn--sm admin-btn-soft-emerald"
              >
                <Plus size={14} />
                <span>Add Medicine Item</span>
              </button>
            </div>

            <div className="admin-table-box admin-table-box--scroll">
              <table className="admin-table admin-table--compact">
                <thead>
                  <tr>
                    <th>Medicine</th>
                    <th>Batch / Lot #</th>
                    <th>Expiry Date</th>
                    <th className="admin-th-center" style={{ width: '5rem' }}>Qty</th>
                    <th className="admin-th-right" style={{ width: '6rem' }}>Unit Cost (₹)</th>
                    <th className="admin-th-right" style={{ width: '6rem' }}>Selling (₹)</th>
                    <th className="admin-th-right" style={{ width: '6rem' }}>Subtotal</th>
                    <th className="admin-th-center" style={{ width: '2.5rem' }}></th>
                  </tr>
                </thead>
                <tbody>
                  {purchaseItems.map((item, idx) => {
                    const lineSubtotal = (Number(item.quantity) || 0) * (Number(item.unit_cost) || 0);
                    return (
                      <tr key={idx}>
                        <td>
                          <select
                            required
                            value={item.medicine_id}
                            onChange={(e) => handleItemChange(idx, 'medicine_id', e.target.value)}
                            className="admin-select admin-input--table"
                          >
                            <option value="">Select Medicine</option>
                            {medicines.map((m) => (
                              <option key={m.id} value={m.id}>
                                {m.name}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <input
                            type="text"
                            required
                            value={item.batch_number}
                            onChange={(e) => handleItemChange(idx, 'batch_number', e.target.value)}
                            placeholder="LOT-123"
                            className="admin-input admin-input--table admin-input--mono"
                            style={{ textTransform: 'uppercase' }}
                          />
                        </td>
                        <td>
                          <input
                            type="date"
                            required
                            value={item.expiry_date}
                            onChange={(e) => handleItemChange(idx, 'expiry_date', e.target.value)}
                            className="admin-input admin-input--table"
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            min="1"
                            required
                            value={item.quantity}
                            onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                            className="admin-input admin-input--table"
                            style={{ textAlign: 'center' }}
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            required
                            value={item.unit_cost}
                            onChange={(e) => handleItemChange(idx, 'unit_cost', e.target.value)}
                            className="admin-input admin-input--table admin-input--mono"
                            style={{ textAlign: 'right' }}
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            required
                            value={item.selling_price}
                            onChange={(e) => handleItemChange(idx, 'selling_price', e.target.value)}
                            className="admin-input admin-input--table admin-input--mono"
                            style={{ textAlign: 'right' }}
                          />
                        </td>
                        <td className="admin-td-right admin-td-mono admin-td-bold" style={{ color: 'var(--adm-text-800)' }}>
                          ₹{lineSubtotal.toFixed(2)}
                        </td>
                        <td className="admin-td-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveItemRow(idx)}
                            className="admin-icon-btn admin-icon-btn--delete"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Total Cost Summary & Action Buttons */}
          <div className="admin-form-actions admin-form-actions--between">
            <div>
              <span className="admin-text-muted" style={{ fontSize: '0.75rem' }}>Calculated Purchase Total:</span>
              <div className="admin-font-mono admin-td-bold" style={{ fontSize: '1.25rem' }}>
                ₹{calculateTotalCost().toFixed(2)}
              </div>
            </div>

            <div className="admin-flex-center">
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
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
                  <span>Commit Purchase & Ingest Stock</span>
                )}
              </button>
            </div>
          </div>
        </form>
      </Modal>

      {/* Verified Inventory Reconciliation Modal */}
      <Modal
        isOpen={!!verifiedResult}
        onClose={() => setVerifiedResult(null)}
        title="Purchase Ingested & Inventory Reconciled"
        subtitle={`Invoice: ${verifiedResult?.purchase?.invoice_number} • Transaction Confirmed`}
        maxWidth="max-w-3xl"
      >
        {verifiedResult && (
          <div className="admin-stack-lg" style={{ fontSize: '0.75rem' }}>
            <div className="admin-verified-banner">
              <ShieldCheck size={28} className="admin-text-emerald" />
              <div>
                <h4 style={{ fontWeight: 700, fontSize: '0.875rem' }}>Automated Inventory Verification Passed</h4>
                <p className="admin-text-emerald" style={{ marginTop: '0.125rem' }}>
                  All batch allocations and updated medicine stock balances have been verified in the database.
                </p>
              </div>
            </div>

            <div className="admin-table-box">
              <table className="admin-table admin-table--compact">
                <thead>
                  <tr>
                    <th>Medicine</th>
                    <th>Batch Lot #</th>
                    <th className="admin-th-center">Qty Added</th>
                    <th className="admin-th-center">Batch Stock</th>
                    <th className="admin-th-center">Total Stock (Before → Now)</th>
                    <th className="admin-th-center">Verification</th>
                  </tr>
                </thead>
                <tbody>
                  {verifiedResult.reconciled.map((item, i) => (
                    <tr key={i}>
                      <td className="admin-td-bold">
                        {item.medicine_name}
                      </td>
                      <td className="admin-td-mono" style={{ fontWeight: 500, color: 'var(--adm-text-700)' }}>
                        {item.batch_number}
                      </td>
                      <td className="admin-td-center admin-td-bold admin-text-emerald">
                        +{item.quantity_added}
                      </td>
                      <td className="admin-td-center admin-td-mono">
                        {item.batch_available_quantity} units
                      </td>
                      <td className="admin-td-center" style={{ fontWeight: 600, color: 'var(--adm-text-700)' }}>
                        {item.previous_medicine_stock} →{' '}
                        <span className="admin-text-emerald" style={{ fontWeight: 700 }}>{item.total_medicine_stock}</span>
                      </td>
                      <td className="admin-td-center">
                        <span className="admin-pill-status admin-pill-status--resolved">
                          <CheckCircle2 size={12} />
                          <span>Verified</span>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="admin-form-actions admin-form-actions--between">
              <button
                onClick={() => navigate('/admin/batches')}
                className="admin-btn-text-emerald"
              >
                <span>View Batches Catalog</span>
                <ArrowRight size={14} />
              </button>

              <button
                onClick={() => setVerifiedResult(null)}
                className="admin-btn admin-btn-primary"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* View Purchase Details Modal */}
      <Modal
        isOpen={!!viewingPurchase}
        onClose={() => setViewingPurchase(null)}
        title={`Purchase Invoice: ${viewingPurchase?.invoice_number}`}
        subtitle={`Recorded on ${viewingPurchase ? new Date(viewingPurchase.purchase_date).toLocaleString() : ''}`}
        maxWidth="max-w-2xl"
      >
        {viewingPurchase && (
          <div className="admin-stack-lg" style={{ fontSize: '0.75rem' }}>
            <div className="admin-grid-3 admin-form-box">
              <div>
                <span className="admin-text-muted" style={{ fontWeight: 500 }}>Supplier:</span>
                <div className="admin-td-bold" style={{ marginTop: '0.125rem' }}>{viewingPurchase.supplier?.name}</div>
              </div>
              <div>
                <span className="admin-text-muted" style={{ fontWeight: 500 }}>Status:</span>
                <div style={{ marginTop: '0.25rem' }}><Badge variant="success">{viewingPurchase.status}</Badge></div>
              </div>
              <div>
                <span className="admin-text-muted" style={{ fontWeight: 500 }}>Total Cost:</span>
                <div className="admin-td-bold admin-td-mono" style={{ marginTop: '0.125rem', fontSize: '0.875rem' }}>
                  ₹{Number(viewingPurchase.total_amount).toFixed(2)}
                </div>
              </div>
            </div>

            <div className="admin-table-box">
              <table className="admin-table admin-table--compact">
                <thead>
                  <tr>
                    <th>Batch ID</th>
                    <th className="admin-th-center">Quantity</th>
                    <th className="admin-th-right">Unit Cost</th>
                    <th className="admin-th-right">Total Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {viewingPurchase.items?.map((item) => (
                    <tr key={item.id}>
                      <td className="admin-td-mono">
                        Batch #{item.batch_id} (Med #{item.medicine_id})
                      </td>
                      <td className="admin-td-center admin-td-bold">{item.quantity}</td>
                      <td className="admin-td-right admin-td-mono">₹{Number(item.unit_cost).toFixed(2)}</td>
                      <td className="admin-td-right admin-td-mono admin-td-bold">₹{Number(item.total_cost).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="admin-flex-end">
              <button
                onClick={() => setViewingPurchase(null)}
                className="admin-btn admin-btn-secondary"
              >
                Close Invoice View
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
