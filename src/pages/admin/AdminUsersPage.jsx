import React, { useState, useEffect } from 'react';
import {
  getUsers,
  createUser,
  updateUser,
  deleteUser
} from '../../services/api';
import { getStoredUser } from '../../services/authService';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Pagination from '../../components/common/Pagination';
import Badge from '../../components/common/Badge';
import {
  Search,
  Plus,
  Edit2,
  UserX,
  Mail,
  RefreshCw
} from 'lucide-react';

export default function UsersPage() {
  const currentUser = getStoredUser();
  const { showToast } = useToast();

  const [users, setUsers] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(15);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const [isAddEditModalOpen, setIsAddEditModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [deactivateTarget, setDeactivateTarget] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    full_name: '',
    role: 'customer',
    password: '',
    is_active: true,
  });

  const fetchUsersList = async () => {
    setIsLoading(true);
    try {
      const params = {
        page,
        page_size: pageSize,
        search: search.trim() || undefined,
        role: roleFilter || undefined,
      };
      const res = await getUsers(params);
      setUsers(res.items || []);
      setTotalItems(res.total || 0);
    } catch {
      showToast('Error loading staff accounts directory', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsersList();
  }, [page, search, roleFilter]);

  const handleOpenAdd = () => {
    setEditingUser(null);
    setFormData({
      username: '',
      email: '',
      full_name: '',
      role: 'customer',
      password: '',
      is_active: true,
    });
    setIsAddEditModalOpen(true);
  };

  const handleOpenEdit = (targetUser) => {
    setEditingUser(targetUser);
    setFormData({
      username: targetUser.username,
      email: targetUser.email,
      full_name: targetUser.full_name,
      role: targetUser.role,
      password: '',
      is_active: targetUser.is_active,
    });
    setIsAddEditModalOpen(true);
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    if (!formData.email.trim() || !formData.full_name.trim()) {
      showToast('Full name and email are mandatory.', 'error');
      return;
    }

    if (!editingUser && (!formData.username.trim() || !formData.password)) {
      showToast('Username and initial password are required.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingUser) {
        const payload = {
          email: formData.email.trim(),
          full_name: formData.full_name.trim(),
          role: formData.role,
          is_active: formData.is_active,
        };
        if (formData.password.trim()) {
          payload.password = formData.password.trim();
        }
        await updateUser(editingUser.id, payload);
        showToast(`User '${formData.username}' updated successfully!`, 'success');
      } else {
        const payload = {
          username: formData.username.trim(),
          email: formData.email.trim(),
          full_name: formData.full_name.trim(),
          role: formData.role,
          password: formData.password.trim(),
        };
        await createUser(payload);
        showToast(`Staff member '${formData.username}' created!`, 'success');
      }
      setIsAddEditModalOpen(false);
      fetchUsersList();
    } catch (err) {
      showToast(err.response?.data?.detail || 'Failed to save staff user.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeactivateConfirm = async () => {
    if (!deactivateTarget) return;
    setIsSubmitting(true);
    try {
      await deleteUser(deactivateTarget.id);
      showToast(`User account '${deactivateTarget.username}' deactivated.`, 'success');
      setDeactivateTarget(null);
      fetchUsersList();
    } catch (err) {
      showToast(err.response?.data?.detail || 'Failed to deactivate user.', 'error');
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
            <span className="admin-kicker-pill admin-kicker-pill--purple">
              Administrator Only
            </span>
            <span className="admin-kicker-dot">•</span>
            <span className="admin-kicker-meta">{totalItems} Registered Staff</span>
          </div>
          <h1 className="admin-page-title">
            Users &amp; Customer Accounts
          </h1>
          <p className="admin-page-desc">
            View registered PharmaCare customers, manage account status, and verify sole administrator access.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="admin-btn admin-btn-primary"
        >
          <Plus size={14} />
          <span>Add Customer Account</span>
        </button>
      </div>

      {/* Filter Bar */}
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
            placeholder="Search by full name, username, or email address..."
            className="admin-input-search"
          />
        </div>

        <div className="admin-filter-col-sm">
          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            className="admin-filter-select"
            style={{ textTransform: 'uppercase', fontWeight: 600 }}
          >
            <option value="">All Roles</option>
            <option value="customer">Customers Only</option>
            <option value="admin">Sole Admin Only</option>
          </select>
        </div>

        <button
          onClick={fetchUsersList}
          title="Refresh List"
          className="admin-icon-btn admin-icon-btn--refresh"
        >
          <RefreshCw size={16} className={isLoading ? 'admin-spin' : ''} />
        </button>
      </div>

      {/* Table */}
      <div className="admin-card admin-card--table">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Staff Member</th>
                <th>Username</th>
                <th>Email Address</th>
                <th className="admin-th-center">Role / Privilege</th>
                <th className="admin-th-center">Account Status</th>
                <th>Joined Date</th>
                <th className="admin-th-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="admin-table-loading">
                    Loading staff accounts...
                  </td>
                </tr>
              ) : users.length > 0 ? (
                users.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div className="admin-td-bold">{u.full_name}</div>
                      {u.id === currentUser?.id && (
                        <span className="admin-text-emerald" style={{ fontSize: '10px', fontWeight: 700, display: 'block' }}>
                          (You)
                        </span>
                      )}
                    </td>
                    <td className="admin-td-mono" style={{ color: 'var(--adm-text-700)' }}>
                      {u.username}
                    </td>
                    <td style={{ color: 'var(--adm-text-600)' }}>
                      <div className="admin-flex-center" style={{ gap: '0.375rem' }}>
                        <Mail size={12} className="admin-text-light" />
                        <span>{u.email}</span>
                      </div>
                    </td>
                    <td className="admin-td-center">
                      <Badge variant={u.role === 'admin' ? 'purple' : 'info'}>
                        {u.role.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="admin-td-center">
                      <Badge variant={u.is_active ? 'success' : 'default'}>
                        {u.is_active ? 'Active' : 'Deactivated'}
                      </Badge>
                    </td>
                    <td style={{ color: 'var(--adm-text-500)' }}>
                      {new Date(u.created_at).toLocaleDateString([], { dateStyle: 'medium' })}
                    </td>
                    <td className="admin-td-right">
                      <div className="admin-flex-end">
                        <button
                          onClick={() => handleOpenEdit(u)}
                          title="Edit User / Change Role"
                          className="admin-icon-btn admin-icon-btn--edit"
                        >
                          <Edit2 size={14} />
                        </button>
                        {u.id !== currentUser?.id && u.is_active && (
                          <button
                            onClick={() => setDeactivateTarget(u)}
                            title="Deactivate Account"
                            className="admin-icon-btn admin-icon-btn--delete"
                          >
                            <UserX size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="admin-table-empty">
                    No users matching criteria.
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

      {/* Add / Edit User Modal */}
      <Modal
        isOpen={isAddEditModalOpen}
        onClose={() => setIsAddEditModalOpen(false)}
        title={editingUser ? `Edit Staff: ${editingUser.username}` : 'Add New Staff Member'}
        subtitle="Manage credentials and system authorization permissions"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSaveUser} className="admin-stack-lg">
          {!editingUser && (
            <div>
              <label className="admin-label">Username *</label>
              <input
                type="text"
                required
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                placeholder="e.g. jdoe"
                className="admin-input admin-input--mono"
              />
            </div>
          )}

          <div>
            <label className="admin-label">Full Legal Name *</label>
            <input
              type="text"
              required
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              placeholder="e.g. John Doe, PharmD"
              className="admin-input"
            />
          </div>

          <div>
            <label className="admin-label">Email Address *</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="e.g. jdoe@pharmacy.com"
              className="admin-input"
            />
          </div>

          <div>
            <label className="admin-label">Account Access Scope</label>
            <div className="admin-form-box" style={{ padding: '0.5rem 0.75rem', fontSize: '0.75rem', fontWeight: 600, color: 'var(--adm-text-700)' }}>
              {formData.role === 'admin'
                ? 'Sole Administrator (Meghana Exclusive)'
                : 'Customer Storefront Account (Shopping, Wishlist, Orders Only)'}
            </div>
          </div>

          <div>
            <label className="admin-label">
              {editingUser ? 'Reset Password (Leave blank to keep current)' : 'Password *'}
            </label>
            <input
              type="password"
              required={!editingUser}
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="Minimum 8 characters"
              className="admin-input admin-input--mono"
            />
          </div>

          {editingUser && (
            <div className="admin-checkbox-row">
              <input
                type="checkbox"
                id="is_active"
                checked={formData.is_active}
                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
              />
              <label htmlFor="is_active" style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--adm-text-700)' }}>
                Account Active & Allowed to Sign In
              </label>
            </div>
          )}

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
                <span>Save Staff Member</span>
              )}
            </button>
          </div>
        </form>
      </Modal>

      {/* Deactivate Confirm Dialog */}
      <ConfirmDialog
        isOpen={!!deactivateTarget}
        onClose={() => setDeactivateTarget(null)}
        onConfirm={handleDeactivateConfirm}
        title="Deactivate Staff Account"
        message={`Are you sure you want to deactivate '${deactivateTarget?.full_name}' (${deactivateTarget?.username})? They will no longer be permitted to log in.`}
        confirmText="Confirm Deactivation"
        isLoading={isSubmitting}
      />
    </div>
  );
}
