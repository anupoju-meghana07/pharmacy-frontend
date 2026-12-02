import React, { useState, useEffect } from 'react';
import {
  getMedicines,
  createMedicine,
  updateMedicine,
  deleteMedicine,
  getCategories,
  createCategory
} from '../../services/api';
import { getStoredUser } from '../../services/authService';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Pagination from '../../components/common/Pagination';
import Badge from '../../components/common/Badge';
import {
  Pill,
  Search,
  Plus,
  Edit2,
  Trash2,
  FolderPlus,
  RefreshCw
} from 'lucide-react';

export default function MedicinesPage() {
  const isAdmin = getStoredUser()?.role === 'admin';
  const { showToast } = useToast();

  const [medicines, setMedicines] = useState([]);
  const [categories, setCategories] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(15);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [stockFilter, setStockFilter] = useState(''); // '', 'low_stock', 'in_stock'
  const [isLoading, setIsLoading] = useState(true);

  // Modals state
  const [isAddEditModalOpen, setIsAddEditModalOpen] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState(null);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [deleteConfirmTarget, setDeleteConfirmTarget] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    generic_name: '',
    brand: '',
    category_id: '',
    manufacturer: '',
    description: '',
    unit_price: 50,
    dosage_form: 'Tablet',
    strength: '',
    image_url: '',
    highlight: '',
    reorder_threshold: 15,
  });

  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  const fetchCategoriesList = async () => {
    try {
      const res = await getCategories({ page_size: 100, is_active: true });
      setCategories(res.items || []);
    } catch {
      showToast('Error loading medicine categories', 'error');
    }
  };

  const fetchMedicinesList = async () => {
    setIsLoading(true);
    try {
      const params = {
        page,
        page_size: pageSize,
        search: search.trim() || undefined,
        category_id: selectedCategory ? Number(selectedCategory) : undefined,
        is_low_stock: stockFilter === 'low_stock' ? true : undefined,
      };
      const res = await getMedicines(params);
      setMedicines(res.items || []);
      setTotalItems(res.total || 0);
    } catch {
      showToast('Error loading medicines catalog', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCategoriesList();
  }, []);

  useEffect(() => {
    fetchMedicinesList();
  }, [page, search, selectedCategory, stockFilter]);

  const handleOpenAddModal = () => {
    setEditingMedicine(null);
    setFormData({
      name: '',
      generic_name: '',
      brand: '',
      category_id: categories[0]?.id ? String(categories[0].id) : '',
      manufacturer: '',
      description: '',
      unit_price: 50,
      dosage_form: 'Tablet',
      strength: '',
      image_url: '',
      highlight: '',
      reorder_threshold: 15,
    });
    setIsAddEditModalOpen(true);
  };

  const handleOpenEditModal = (med) => {
    setEditingMedicine(med);
    setFormData({
      name: med.name,
      generic_name: med.generic_name || '',
      brand: med.brand || '',
      category_id: String(med.category_id),
      manufacturer: med.manufacturer || '',
      description: med.description || '',
      unit_price: Number(med.unit_price || med.selling_price || 50),
      dosage_form: med.dosage_form || 'Tablet',
      strength: med.strength || '',
      image_url: med.image_url || '',
      highlight: med.highlight || '',
      reorder_threshold: med.reorder_threshold,
    });
    setIsAddEditModalOpen(true);
  };

  const handleSaveMedicine = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.category_id) {
      showToast('Medicine name and Category are required.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        name: formData.name.trim(),
        generic_name: formData.generic_name.trim() || null,
        brand: formData.brand.trim() || null,
        category_id: Number(formData.category_id),
        manufacturer: formData.manufacturer.trim() || null,
        description: formData.description.trim() || null,
        unit_price: Number(formData.unit_price) || 0,
        dosage_form: formData.dosage_form.trim() || 'Tablet',
        strength: formData.strength.trim() || null,
        image_url: formData.image_url.trim() || null,
        highlight: formData.highlight.trim() || null,
        reorder_threshold: Number(formData.reorder_threshold) || 0,
      };

      if (editingMedicine) {
        await updateMedicine(editingMedicine.id, payload);
        showToast(`Medicine '${formData.name}' updated successfully!`, 'success');
      } else {
        await createMedicine(payload);
        showToast(`Medicine '${formData.name}' added to catalog!`, 'success');
      }
      setIsAddEditModalOpen(false);
      fetchMedicinesList();
    } catch (err) {
      showToast(err.response?.data?.detail || 'Failed to save medicine.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirmTarget) return;
    setIsSubmitting(true);
    try {
      const res = await deleteMedicine(deleteConfirmTarget.id);
      showToast(res.message, 'success');
      setDeleteConfirmTarget(null);
      fetchMedicinesList();
    } catch (err) {
      showToast(err.response?.data?.detail || 'Failed to delete medicine.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) {
      showToast('Category name is required.', 'error');
      return;
    }
    try {
      const cat = await createCategory({ name: newCatName.trim(), description: newCatDesc.trim() || null });
      showToast(`Category '${cat.name}' created!`, 'success');
      setNewCatName('');
      setNewCatDesc('');
      setIsCategoryModalOpen(false);
      fetchCategoriesList();
      setFormData((prev) => ({ ...prev, category_id: String(cat.id) }));
    } catch (err) {
      showToast(err.response?.data?.detail || 'Failed to create category.', 'error');
    }
  };

  const totalPages = Math.ceil(totalItems / pageSize);

  return (
    <div className="admin-page">
      {/* Header & Controls */}
      <div className="admin-hero-banner">
        <div>
          <div className="admin-hero-kicker">
            <span className="admin-kicker-pill admin-kicker-pill--emerald">
              Formulary Master
            </span>
            <span className="admin-kicker-dot">•</span>
            <span className="admin-kicker-meta">{totalItems} Formulations Listed</span>
          </div>
          <h1 className="admin-page-title">
            Medicine Management
          </h1>
          <p className="admin-page-desc">
            Configure pharmaceutical products, generic classifications, brands, and reorder levels.
          </p>
        </div>

        <div className="admin-hero-actions">
          <button
            onClick={() => setIsCategoryModalOpen(true)}
            className="admin-btn admin-btn-secondary"
          >
            <FolderPlus size={14} />
            <span>Categories</span>
          </button>
          <button
            onClick={handleOpenAddModal}
            className="admin-btn admin-btn-primary"
          >
            <Plus size={14} />
            <span>Add Medicine</span>
          </button>
        </div>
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
            placeholder="Search by brand name, generic formulation, or manufacturer..."
            className="admin-input-search"
          />
        </div>

        <div className="admin-filter-col-md">
          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setPage(1);
            }}
            className="admin-filter-select"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="admin-filter-col-sm">
          <select
            value={stockFilter}
            onChange={(e) => {
              setStockFilter(e.target.value);
              setPage(1);
            }}
            className="admin-filter-select"
          >
            <option value="">All Stock Levels</option>
            <option value="low_stock">Low Stock Only</option>
          </select>
        </div>

        <button
          onClick={fetchMedicinesList}
          title="Refresh List"
          className="admin-icon-btn admin-icon-btn--refresh"
        >
          <RefreshCw size={16} className={isLoading ? 'admin-spin' : ''} />
        </button>
      </div>

      {/* Medicines Table */}
      <div className="admin-card admin-card--table">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Medicine & Brand</th>
                <th>Generic Name</th>
                <th>Category</th>
                <th>Manufacturer</th>
                <th className="admin-th-center">Reorder Level</th>
                <th className="admin-th-center">Available Stock</th>
                <th className="admin-th-center">Inventory Health</th>
                <th className="admin-th-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="admin-table-loading">
                    <div className="admin-table-empty-inner">
                      <div className="admin-spinner admin-spinner--emerald" />
                      <span style={{ fontWeight: 500 }}>Loading medicines catalog...</span>
                    </div>
                  </td>
                </tr>
              ) : medicines.length > 0 ? (
                medicines.map((med) => (
                  <tr key={med.id}>
                    <td>
                      <div className="admin-td-bold">{med.name}</div>
                      {med.brand && (
                        <div className="admin-td-sub">Brand: {med.brand}</div>
                      )}
                    </td>
                    <td style={{ color: 'var(--adm-text-700)', fontWeight: 500 }}>
                      {med.generic_name || '—'}
                    </td>
                    <td style={{ color: 'var(--adm-text-600)' }}>
                      {med.category?.name || 'Unassigned'}
                    </td>
                    <td style={{ color: 'var(--adm-text-500)' }}>
                      {med.manufacturer || '—'}
                    </td>
                    <td className="admin-td-center admin-td-mono" style={{ fontWeight: 500, color: 'var(--adm-text-600)' }}>
                      {med.reorder_threshold} units
                    </td>
                    <td className="admin-td-center">
                      <span className="admin-td-bold" style={{ fontSize: '0.875rem' }}>
                        {med.total_stock}
                      </span>
                      <span className="admin-td-sub" style={{ display: 'block', color: 'var(--adm-text-400)' }}>
                        ({med.active_batches_count} batches)
                      </span>
                    </td>
                    <td className="admin-td-center">
                      {med.total_stock === 0 ? (
                        <Badge variant="critical">Out of Stock</Badge>
                      ) : med.is_low_stock ? (
                        <Badge variant="warning">Low Stock</Badge>
                      ) : (
                        <Badge variant="success">In Stock</Badge>
                      )}
                    </td>
                    <td className="admin-td-right">
                      <div className="admin-flex-end">
                        <button
                          onClick={() => handleOpenEditModal(med)}
                          title="Edit Medicine"
                          className="admin-icon-btn admin-icon-btn--edit"
                        >
                          <Edit2 size={14} />
                        </button>
                        {isAdmin && (
                          <button
                            onClick={() => setDeleteConfirmTarget(med)}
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
                  <td colSpan={8} className="admin-table-empty">
                    <div className="admin-table-empty-inner">
                      <Pill size={32} strokeWidth={1.25} style={{ color: 'var(--adm-text-300)' }} />
                      <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--adm-text-700)' }}>No medicines found</p>
                      <p style={{ fontSize: '11px', color: 'var(--adm-text-400)' }}>
                        Adjust your search or click "Add Medicine" to register new items.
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

      {/* Add / Edit Medicine Modal */}
      <Modal
        isOpen={isAddEditModalOpen}
        onClose={() => setIsAddEditModalOpen(false)}
        title={editingMedicine ? 'Edit Medicine' : 'Add New Medicine'}
        subtitle="Specify product attributes, category, and minimum stock threshold"
      >
        <form onSubmit={handleSaveMedicine} className="admin-stack-lg">
          <div className="admin-form-grid-2">
            <div>
              <label className="admin-label">Medicine Name *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Amoxicillin Trihydrate 500mg"
                className="admin-input"
              />
            </div>
            <div>
              <label className="admin-label">Generic Name</label>
              <input
                type="text"
                value={formData.generic_name}
                onChange={(e) => setFormData({ ...formData, generic_name: e.target.value })}
                placeholder="e.g. Amoxicillin"
                className="admin-input"
              />
            </div>
          </div>

          <div className="admin-form-grid-3">
            <div>
              <label className="admin-label">Brand / Trade Name</label>
              <input
                type="text"
                value={formData.brand}
                onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                placeholder="e.g. Amoxil"
                className="admin-input"
              />
            </div>
            <div>
              <label className="admin-label">Category *</label>
              <select
                required
                value={formData.category_id}
                onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                className="admin-select"
              >
                <option value="">Select Category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="admin-label">Reorder Threshold (Units) *</label>
              <input
                type="number"
                min="0"
                required
                value={formData.reorder_threshold}
                onChange={(e) => setFormData({ ...formData, reorder_threshold: Number(e.target.value) })}
                className="admin-input"
              />
            </div>
          </div>

          <div className="admin-form-grid-3">
            <div>
              <label className="admin-label">Manufacturer / Pharmaceutical Lab</label>
              <input
                type="text"
                value={formData.manufacturer}
                onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })}
                placeholder="e.g. Micro Labs, Abbott, Pfizer"
                className="admin-input"
              />
            </div>
            <div>
              <label className="admin-label">Storefront Unit Price (₹)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.unit_price}
                onChange={(e) => setFormData({ ...formData, unit_price: e.target.value })}
                className="admin-input"
              />
            </div>
            <div>
              <label className="admin-label">Strength &amp; Form</label>
              <input
                type="text"
                value={formData.strength}
                onChange={(e) => setFormData({ ...formData, strength: e.target.value })}
                placeholder="e.g. 650 mg Tablet"
                className="admin-input"
              />
            </div>
          </div>

          <div className="admin-form-grid-2">
            <div>
              <label className="admin-label">Dosage Form</label>
              <input
                type="text"
                value={formData.dosage_form}
                onChange={(e) => setFormData({ ...formData, dosage_form: e.target.value })}
                placeholder="Tablet, Syrup, Capsule, Powder..."
                className="admin-input"
              />
            </div>
            <div>
              <label className="admin-label">Product Image URL (Storefront)</label>
              <input
                type="text"
                value={formData.image_url}
                onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                placeholder="https://..."
                className="admin-input"
              />
            </div>
          </div>

          <div>
            <label className="admin-label">Description & Dosage Notes</label>
            <textarea
              rows="2"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Optional clinical notes or storage conditions..."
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
                <span>Save Medicine</span>
              )}
            </button>
          </div>
        </form>
      </Modal>

      {/* Quick Add Category Modal */}
      <Modal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        title="Manage Categories"
        subtitle="Create pharmaceutical classification categories"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCreateCategory} className="admin-stack-lg">
          <div>
            <label className="admin-label">New Category Name *</label>
            <input
              type="text"
              required
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="e.g. Analgesics, Antivirals"
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">Description (Optional)</label>
            <textarea
              rows="2"
              value={newCatDesc}
              onChange={(e) => setNewCatDesc(e.target.value)}
              placeholder="Category therapeutic notes..."
              className="admin-textarea"
            />
          </div>
          <div className="admin-form-actions">
            <button
              type="button"
              onClick={() => setIsCategoryModalOpen(false)}
              className="admin-btn admin-btn-secondary"
            >
              Close
            </button>
            <button
              type="submit"
              className="admin-btn admin-btn-primary"
            >
              Add Category
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete / Deactivate Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteConfirmTarget}
        onClose={() => setDeleteConfirmTarget(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Medicine"
        message={`Are you sure you want to remove '${deleteConfirmTarget?.name}'? If batches or sales exist, it will be safely deactivated to protect audit history.`}
        confirmText="Confirm Deletion"
        isLoading={isSubmitting}
      />
    </div>
  );
}
