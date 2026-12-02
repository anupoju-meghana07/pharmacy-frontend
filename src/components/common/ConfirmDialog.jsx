import React from 'react';
import Modal from './Modal';
import { AlertTriangle } from 'lucide-react';

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed with this action?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  isDestructive = true,
  isLoading = false,
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="max-w-md">
      <div className="admin-confirm-row">
        <div
          className={`admin-confirm-icon ${
            isDestructive ? 'admin-confirm-icon--danger' : 'admin-confirm-icon--warning'
          }`}
        >
          <AlertTriangle size={24} />
        </div>
        <div className="admin-confirm-msg">
          {message}
        </div>
      </div>
      <div className="admin-confirm-actions">
        <button
          type="button"
          onClick={onClose}
          disabled={isLoading}
          className="admin-btn admin-btn-secondary"
        >
          {cancelText}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={isLoading}
          className={`admin-btn ${isDestructive ? 'admin-btn-danger' : 'admin-btn-primary'}`}
        >
          {isLoading ? (
            <div className="admin-spinner" />
          ) : (
            <span>{confirmText}</span>
          )}
        </button>
      </div>
    </Modal>
  );
}
