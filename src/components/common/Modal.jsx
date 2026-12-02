import React, { useEffect } from 'react';
import { X } from 'lucide-react';

const MAX_WIDTH_MAP = {
  'max-w-md': 'admin-modal-dialog--md',
  'max-w-lg': 'admin-modal-dialog--lg',
  'max-w-2xl': 'admin-modal-dialog--2xl',
  'max-w-3xl': 'admin-modal-dialog--3xl',
  'max-w-4xl': 'admin-modal-dialog--4xl',
};

export default function Modal({ isOpen, onClose, title, subtitle, children, maxWidth = 'max-w-2xl' }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClass = MAX_WIDTH_MAP[maxWidth] || 'admin-modal-dialog--2xl';

  return (
    <div className="admin-modal-overlay">
      <div
        className="admin-modal-backdrop"
        onClick={onClose}
      />

      <div className="admin-modal-center">
        <div
          className={`admin-modal-dialog ${sizeClass}`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="admin-modal-header">
            <div>
              <h3 className="admin-modal-title">{title}</h3>
              {subtitle && <p className="admin-modal-subtitle">{subtitle}</p>}
            </div>
            <button
              onClick={onClose}
              className="admin-modal-close"
            >
              <X size={20} />
            </button>
          </div>

          <div className="admin-modal-body">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
