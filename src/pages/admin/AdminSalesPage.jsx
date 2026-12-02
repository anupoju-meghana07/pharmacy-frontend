import React, { useState, useEffect } from 'react';
import {
  getMedicines,
  getFefoBatches,
  createSale,
  getSales
} from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';
import Pagination from '../../components/common/Pagination';
import {
  Receipt,
  Search,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  Printer,
  Pill,
  History
} from 'lucide-react';

export default function SalesPage() {
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('pos'); // 'pos' or 'history'

  // POS State
  const [medicines, setMedicines] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState([]); // [{ medicine, quantity, fefoBatches, unitPrice }]
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [discount, setDiscount] = useState('0.00');
  const [tax, setTax] = useState('0.00');
  const [isProcessing, setIsProcessing] = useState(false);
  const [completedSale, setCompletedSale] = useState(null);

  // History State
  const [salesHistory, setSalesHistory] = useState([]);
  const [totalSalesCount, setTotalSalesCount] = useState(0);
  const [historyPage, setHistoryPage] = useState(1);
  const [historySearch, setHistorySearch] = useState('');
  const [historyLoading, setHistoryLoading] = useState(false);

  // Fetch available medicines for POS
  useEffect(() => {
    getMedicines({ page_size: 100, is_active: true })
      .then((res) => setMedicines(res.items || []))
      .catch(() => showToast('Failed to load medicines for POS', 'error'));
  }, []);

  const fetchSalesHistory = async () => {
    setHistoryLoading(true);
    try {
      const res = await getSales({
        page: historyPage,
        page_size: 15,
        search: historySearch.trim() || undefined,
      });
      setSalesHistory(res.items || []);
      setTotalSalesCount(res.total || 0);
    } catch {
      showToast('Error loading sales history', 'error');
    } finally {
      setHistoryLoading(false);
    }
  };

  // Fetch history when tab changes
  useEffect(() => {
    if (activeTab === 'history') {
      fetchSalesHistory();
    }
  }, [activeTab, historyPage, historySearch]);

  const handleAddToCart = async (med) => {
    if (med.total_stock <= 0) {
      showToast(`'${med.name}' is out of stock!`, 'warning');
      return;
    }

    const existingIndex = cart.findIndex((item) => item.medicine.id === med.id);
    if (existingIndex >= 0) {
      const currentQty = cart[existingIndex].quantity;
      if (currentQty + 1 > med.total_stock) {
        showToast(`Cannot add more than available stock (${med.total_stock} units).`, 'warning');
        return;
      }
      const updated = [...cart];
      updated[existingIndex].quantity += 1;
      setCart(updated);
    } else {
      try {
        const fefoBatches = await getFefoBatches(med.id);
        if (!fefoBatches || fefoBatches.length === 0) {
          showToast(`No active non-expired batches found for '${med.name}'.`, 'error');
          return;
        }
        const unitPrice = Number(fefoBatches[0].selling_price) || 10.0;
        setCart([
          ...cart,
          {
            medicine: med,
            quantity: 1,
            unitPrice,
            fefoBatches,
            selectedBatchId: null,
          },
        ]);
      } catch {
        showToast('Error fetching batch pricing.', 'error');
      }
    }
  };

  const handleUpdateQty = (idx, newQty) => {
    const itm = cart[idx];
    if (newQty <= 0) {
      handleRemoveFromCart(idx);
      return;
    }
    const maxAllowed = itm.selectedBatchId
      ? itm.fefoBatches.find((b) => b.id === Number(itm.selectedBatchId))?.available_quantity || itm.medicine.total_stock
      : itm.medicine.total_stock;

    if (newQty > maxAllowed) {
      showToast(`Cannot exceed available units (${maxAllowed} units).`, 'warning');
      return;
    }
    const updated = [...cart];
    updated[idx].quantity = newQty;
    setCart(updated);
  };

  const handleBatchChange = (idx, batchIdStr) => {
    const updated = [...cart];
    const itm = updated[idx];
    if (!batchIdStr) {
      itm.selectedBatchId = null;
      itm.unitPrice = Number(itm.fefoBatches[0]?.selling_price) || 10.0;
    } else {
      const bId = Number(batchIdStr);
      const chosen = itm.fefoBatches.find((b) => b.id === bId);
      if (chosen) {
        itm.selectedBatchId = bId;
        itm.unitPrice = Number(chosen.selling_price) || itm.unitPrice;
        if (itm.quantity > chosen.available_quantity) {
          itm.quantity = chosen.available_quantity;
        }
      }
    }
    setCart(updated);
  };

  const handleRemoveFromCart = (idx) => {
    setCart(cart.filter((_, i) => i !== idx));
  };

  const calculateSubtotal = () => {
    return cart.reduce((acc, itm) => acc + itm.quantity * itm.unitPrice, 0);
  };

  const calculateTotal = () => {
    const sub = calculateSubtotal();
    const d = Number(discount) || 0;
    const t = Number(tax) || 0;
    return Math.max(0, sub + t - d);
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      showToast('Billing cart is empty.', 'warning');
      return;
    }

    setIsProcessing(true);
    try {
      const payload = {
        customer_name: customerName.trim() || 'Walk-in Customer',
        customer_phone: customerPhone.trim() || null,
        payment_method: paymentMethod,
        discount: Number(discount) || 0,
        tax: Number(tax) || 0,
        items: cart.map((itm) => ({
          medicine_id: itm.medicine.id,
          batch_id: itm.selectedBatchId ? Number(itm.selectedBatchId) : undefined,
          quantity: itm.quantity,
          unit_price: itm.unitPrice,
        })),
      };

      const sale = await createSale(payload);
      showToast(`Invoice ${sale.invoice_number} created successfully!`, 'success');
      setCompletedSale(sale);
      setCart([]);
      setCustomerName('');
      setCustomerPhone('');
      setDiscount('0.00');
      setTax('0.00');

      getMedicines({ page_size: 100, is_active: true }).then((res) => setMedicines(res.items || []));
    } catch (err) {
      showToast(err.response?.data?.detail || 'Checkout transaction failed.', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  const filteredMedicines = medicines.filter(
    (m) =>
      m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (m.generic_name && m.generic_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (m.brand && m.brand.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="admin-page admin-page--compact">
      {/* View Toggle Header */}
      <div className="admin-card admin-card--p4 admin-flex-between">
        <div className="admin-tabs-pill">
          <button
            onClick={() => setActiveTab('pos')}
            className={`admin-tab-pill ${activeTab === 'pos' ? 'is-active' : ''}`}
          >
            <Receipt size={16} />
            <span>POS Billing Terminal</span>
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`admin-tab-pill ${activeTab === 'history' ? 'is-active' : ''}`}
          >
            <History size={16} />
            <span>Sales History & Invoices</span>
          </button>
        </div>

        <div className="admin-flex-center" style={{ fontSize: '0.75rem', color: 'var(--adm-text-500)' }}>
          <span
            className="admin-pulse"
            style={{ width: '0.5rem', height: '0.5rem', borderRadius: '9999px', backgroundColor: 'var(--adm-emerald-500)' }}
          />
          <span>FEFO Dispensing Active</span>
        </div>
      </div>

      {activeTab === 'pos' ? (
        /* POS TERMINAL INTERFACE */
        <div className="admin-pos-layout">
          {/* Left: Medicine Search & Selector (7 columns) */}
          <div className="admin-pos-left admin-stack-lg">
            <div className="admin-card admin-card--p4">
              <div className="admin-search-wrap">
                <Search size={16} className="admin-search-icon" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Scan or type medicine brand, generic formulation..."
                  className="admin-input-search admin-input-search--tall"
                />
              </div>
            </div>

            {/* Medicines Grid */}
            <div className="admin-pos-med-grid">
              {filteredMedicines.map((med) => {
                const inCart = cart.find((i) => i.medicine.id === med.id);
                return (
                  <div
                    key={med.id}
                    onClick={() => handleAddToCart(med)}
                    className={`admin-pos-card ${inCart ? 'is-in-cart' : ''}`}
                  >
                    <div>
                      <div className="admin-flex-between" style={{ alignItems: 'flex-start', gap: '0.5rem' }}>
                        <div className="admin-td-bold" style={{ fontSize: '0.75rem', lineHeight: 1.375 }}>
                          {med.name}
                        </div>
                        {med.total_stock === 0 ? (
                          <Badge variant="critical" size="xs">Out</Badge>
                        ) : med.is_low_stock ? (
                          <Badge variant="warning" size="xs">Low</Badge>
                        ) : (
                          <Badge variant="success" size="xs">Stock</Badge>
                        )}
                      </div>
                      <div className="admin-td-sub" style={{ marginTop: '0.25rem', fontWeight: 500 }}>
                        {med.generic_name || med.brand || 'Standard form'}
                      </div>
                    </div>

                    <div className="admin-pos-card-foot">
                      <div>
                        <span className="admin-td-sub--xs" style={{ display: 'block' }}>Available Units:</span>
                        <span className="admin-font-mono admin-td-bold" style={{ color: 'var(--adm-text-800)' }}>
                          {med.total_stock}
                        </span>
                      </div>
                      <button
                        type="button"
                        className="admin-pos-add-btn"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Cart & Billing Checkout Panel (5 columns) */}
          <div className="admin-pos-right admin-pos-cart-panel">
            <div>
              <div className="admin-pos-cart-header">
                <div className="admin-flex-center">
                  <div className="admin-pos-cart-icon">
                    <ShoppingCart size={16} />
                  </div>
                  <div>
                    <h3 className="admin-chart-title">Billing Cart</h3>
                    <p className="admin-td-sub">{cart.length} item(s) selected</p>
                  </div>
                </div>
                {cart.length > 0 && (
                  <button
                    onClick={() => setCart([])}
                    className="admin-btn-text-rose"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {/* Cart Items List */}
              <div className="admin-pos-cart-list">
                {cart.length > 0 ? (
                  cart.map((item, idx) => (
                    <div key={item.medicine.id} className="admin-pos-cart-item">
                      <div className="admin-flex-between" style={{ alignItems: 'flex-start' }}>
                        <div>
                          <div className="admin-td-bold" style={{ fontSize: '0.75rem' }}>{item.medicine.name}</div>
                          <div className="admin-font-mono admin-text-emerald" style={{ fontSize: '10px', marginTop: '0.125rem' }}>
                            Unit Price: ₹{item.unitPrice.toFixed(2)}
                          </div>
                        </div>
                        <button
                          onClick={() => handleRemoveFromCart(idx)}
                          className="admin-icon-btn admin-icon-btn--delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>

                      {/* Quantity Selector & Item Total */}
                      <div className="admin-flex-between" style={{ paddingTop: '0.25rem' }}>
                        <div className="admin-qty-stepper">
                          <button
                            type="button"
                            onClick={() => handleUpdateQty(idx, item.quantity - 1)}
                          >
                            <Minus size={12} />
                          </button>
                          <input
                            type="number"
                            min="1"
                            max={item.medicine.total_stock}
                            value={item.quantity}
                            onChange={(e) => handleUpdateQty(idx, Number(e.target.value))}
                          />
                          <button
                            type="button"
                            onClick={() => handleUpdateQty(idx, item.quantity + 1)}
                          >
                            <Plus size={12} />
                          </button>
                        </div>

                        <div className="admin-font-mono admin-td-bold" style={{ fontSize: '0.75rem' }}>
                          ₹{(item.quantity * item.unitPrice).toFixed(2)}
                        </div>
                      </div>

                      {/* FEFO Batch Transparency & Manual Override */}
                      {item.fefoBatches && item.fefoBatches.length > 0 && (
                        <div>
                          <label
                            className="admin-label"
                            style={{ fontSize: '10px', textTransform: 'uppercase', color: 'var(--adm-text-500)', letterSpacing: '0.05em' }}
                          >
                            Batch Allocation (FEFO)
                          </label>
                          <select
                            value={item.selectedBatchId || ''}
                            onChange={(e) => handleBatchChange(idx, e.target.value)}
                            className="admin-select admin-input--compact admin-input--mono"
                            style={{ fontSize: '11px' }}
                          >
                            <option value="">
                              ⚡ Auto FEFO: {item.fefoBatches[0].batch_number} (Exp: {item.fefoBatches[0].expiry_date})
                            </option>
                            {item.fefoBatches.map((b) => (
                              <option key={b.id} value={b.id}>
                                Batch #{b.batch_number} • Exp {b.expiry_date} • {b.available_quantity} avail • ₹{Number(b.selling_price).toFixed(2)}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="admin-widget-empty" style={{ color: 'var(--adm-text-400)' }}>
                    <Pill size={32} strokeWidth={1.25} style={{ color: 'var(--adm-text-300)' }} />
                    <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--adm-text-600)' }}>Cart is empty</p>
                    <p style={{ fontSize: '11px', color: 'var(--adm-text-400)' }}>
                      Select medicines from the catalog to bill.
                    </p>
                  </div>
                )}
              </div>

              {/* Customer & Payment Inputs */}
              <div className="admin-stack-md" style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--adm-border-soft)' }}>
                <div className="admin-grid-2-tight">
                  <div>
                    <label className="admin-label admin-label--sm">
                      Customer Name
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Walk-in Customer"
                      className="admin-input admin-input--compact"
                    />
                  </div>
                  <div>
                    <label className="admin-label admin-label--sm">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="e.g. 555-0144"
                      className="admin-input admin-input--compact"
                    />
                  </div>
                </div>

                <div className="admin-grid-3-tight">
                  <div>
                    <label className="admin-label admin-label--sm">
                      Payment
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="admin-select admin-input--compact"
                      style={{ textTransform: 'capitalize' }}
                    >
                      <option value="cash">Cash</option>
                      <option value="card">Card</option>
                      <option value="upi">UPI</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="admin-label admin-label--sm">
                      Discount (₹)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={discount}
                      onChange={(e) => setDiscount(e.target.value)}
                      className="admin-input admin-input--compact admin-input--mono"
                    />
                  </div>
                  <div>
                    <label className="admin-label admin-label--sm">
                      Tax (₹)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={tax}
                      onChange={(e) => setTax(e.target.value)}
                      className="admin-input admin-input--compact admin-input--mono"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Checkout Pricing Total & Action */}
            <div className="admin-pos-totals">
              <div className="admin-stack-sm" style={{ gap: '0.25rem' }}>
                <div className="admin-pos-total-row">
                  <span>Subtotal:</span>
                  <span className="admin-font-mono" style={{ fontWeight: 500 }}>₹{calculateSubtotal().toFixed(2)}</span>
                </div>
                {Number(discount) > 0 && (
                  <div className="admin-pos-total-row admin-text-emerald">
                    <span>Discount:</span>
                    <span className="admin-font-mono" style={{ fontWeight: 500 }}>-₹{Number(discount).toFixed(2)}</span>
                  </div>
                )}
                {Number(tax) > 0 && (
                  <div className="admin-pos-total-row">
                    <span>Tax:</span>
                    <span className="admin-font-mono" style={{ fontWeight: 500 }}>+₹{Number(tax).toFixed(2)}</span>
                  </div>
                )}
                <div className="admin-pos-grand-total">
                  <span>Grand Total:</span>
                  <span className="admin-font-mono admin-text-emerald">₹{calculateTotal().toFixed(2)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                disabled={isProcessing || cart.length === 0}
                className="admin-btn admin-btn-primary admin-btn--lg"
              >
                {isProcessing ? (
                  <div className="admin-spinner admin-spinner--lg" />
                ) : (
                  <>
                    <Receipt size={16} />
                    <span>Complete Sale & Deduct FEFO Stock</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* SALES HISTORY TAB */
        <div className="admin-card admin-card--p4 admin-card--table admin-stack-lg">
          <div className="admin-search-wrap">
            <Search size={16} className="admin-search-icon" />
            <input
              type="text"
              value={historySearch}
              onChange={(e) => {
                setHistorySearch(e.target.value);
                setHistoryPage(1);
              }}
              placeholder="Search sales history by invoice number, customer name, or phone..."
              className="admin-input-search"
            />
          </div>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Invoice #</th>
                  <th>Date & Time</th>
                  <th>Customer</th>
                  <th>Payment Method</th>
                  <th className="admin-th-center">Items Count</th>
                  <th className="admin-th-right">Total Amount</th>
                  <th className="admin-th-center">Status</th>
                  <th className="admin-th-right">Receipt</th>
                </tr>
              </thead>
              <tbody>
                {historyLoading ? (
                  <tr>
                    <td colSpan={8} className="admin-table-loading">
                      Loading sales history...
                    </td>
                  </tr>
                ) : salesHistory.length > 0 ? (
                  salesHistory.map((s) => (
                    <tr key={s.id}>
                      <td className="admin-td-mono admin-td-bold">
                        {s.invoice_number}
                      </td>
                      <td style={{ color: 'var(--adm-text-600)' }}>
                        {new Date(s.sale_date).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                      </td>
                      <td style={{ fontWeight: 500, color: 'var(--adm-text-800)' }}>
                        {s.customer_name || 'Walk-in'}
                      </td>
                      <td style={{ textTransform: 'uppercase', fontWeight: 600, color: 'var(--adm-text-600)' }}>
                        {s.payment_method}
                      </td>
                      <td className="admin-td-center" style={{ fontWeight: 700, color: 'var(--adm-text-700)' }}>
                        {s.items?.length || 0}
                      </td>
                      <td className="admin-td-right admin-td-mono admin-td-bold">
                        ₹{Number(s.total_amount).toFixed(2)}
                      </td>
                      <td className="admin-td-center">
                        <Badge variant={s.status === 'completed' ? 'success' : 'default'}>
                          {s.status}
                        </Badge>
                      </td>
                      <td className="admin-td-right">
                        <button
                          onClick={() => setCompletedSale(s)}
                          className="admin-action-chip"
                        >
                          <Printer size={14} />
                          <span>Receipt</span>
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="admin-table-empty">
                      No sales history records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            page={historyPage}
            totalPages={Math.ceil(totalSalesCount / 15)}
            totalItems={totalSalesCount}
            pageSize={15}
            onPageChange={setHistoryPage}
          />
        </div>
      )}

      {/* Printable Receipt Modal */}
      <Modal
        isOpen={!!completedSale}
        onClose={() => setCompletedSale(null)}
        title="Official Sales Invoice Receipt"
        subtitle={`Invoice sequence: ${completedSale?.invoice_number}`}
        maxWidth="max-w-md"
      >
        {completedSale && (
          <div id="printable-receipt" className="admin-receipt">
            {/* Header / Pharmacy Info */}
            <div className="admin-receipt-head">
              <h3 className="admin-chart-title">PHARMACARE PHARMACY</h3>
              <p className="admin-td-sub">Medical Center Dispensary • License #PH-2026-991</p>
              <div className="admin-font-mono admin-td-sub--xs" style={{ marginTop: '0.5rem', color: 'var(--adm-text-600)' }}>
                Invoice: <strong>{completedSale.invoice_number}</strong><br />
                Date: {new Date(completedSale.sale_date).toLocaleString()}
              </div>
            </div>

            {/* Customer */}
            <div style={{ color: 'var(--adm-text-600)', fontSize: '11px' }}>
              Customer: <strong>{completedSale.customer_name || 'Walk-in'}</strong>{' '}
              {completedSale.customer_phone && `(${completedSale.customer_phone})`}
            </div>

            {/* Items Table */}
            <div className="admin-receipt-table-wrap">
              <table className="admin-table admin-table--compact">
                <thead>
                  <tr>
                    <th style={{ padding: '0.25rem 0' }}>Item / Batch</th>
                    <th className="admin-th-center" style={{ padding: '0.25rem 0' }}>Qty</th>
                    <th className="admin-th-right" style={{ padding: '0.25rem 0' }}>Price</th>
                    <th className="admin-th-right" style={{ padding: '0.25rem 0' }}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {completedSale.items?.map((item) => (
                    <tr key={item.id}>
                      <td style={{ padding: '0.25rem 0' }}>
                        <div className="admin-td-bold">
                          {item.medicine_name || medicines.find((m) => m.id === item.medicine_id)?.name || `Med #${item.medicine_id}`}
                        </div>
                        <div className="admin-td-sub--xs admin-font-mono">
                          Batch: {item.batch_number || `Lot #${item.batch_id}`}
                        </div>
                      </td>
                      <td className="admin-td-center admin-td-bold" style={{ padding: '0.25rem 0' }}>{item.quantity}</td>
                      <td className="admin-td-right admin-td-mono" style={{ padding: '0.25rem 0' }}>₹{Number(item.unit_price).toFixed(2)}</td>
                      <td className="admin-td-right admin-td-mono admin-td-bold" style={{ padding: '0.25rem 0' }}>₹{Number(item.total_price).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Summary */}
            <div className="admin-receipt-summary">
              <div style={{ color: 'var(--adm-text-600)' }}>Subtotal: ₹{Number(completedSale.subtotal).toFixed(2)}</div>
              {Number(completedSale.discount) > 0 && (
                <div className="admin-text-emerald">Discount: -₹{Number(completedSale.discount).toFixed(2)}</div>
              )}
              {Number(completedSale.tax) > 0 && (
                <div style={{ color: 'var(--adm-text-600)' }}>Tax: +₹{Number(completedSale.tax).toFixed(2)}</div>
              )}
              <div className="admin-td-bold" style={{ fontSize: '0.875rem', paddingTop: '0.25rem', borderTop: '1px solid var(--adm-border)' }}>
                Grand Total: ₹{Number(completedSale.total_amount).toFixed(2)}
              </div>
              <div className="admin-td-sub--xs" style={{ textTransform: 'uppercase', color: 'var(--adm-text-500)' }}>
                Paid via {completedSale.payment_method}
              </div>
            </div>

            <div className="admin-td-sub--xs" style={{ textAlign: 'center', paddingTop: '0.5rem' }}>
              Thank you for trusting PharmaCare Health Services!
            </div>

            {/* Action Buttons */}
            <div className="admin-form-actions admin-form-actions--between no-print">
              <button
                type="button"
                onClick={() => setCompletedSale(null)}
                className="admin-btn admin-btn-secondary"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handlePrintReceipt}
                className="admin-btn admin-btn-primary"
              >
                <Printer size={16} />
                <span>Print Receipt</span>
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
