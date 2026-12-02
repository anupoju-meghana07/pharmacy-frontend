import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, totalPages, totalItems, pageSize, onPageChange }) {
  if (totalPages <= 1 && totalItems <= pageSize) return null;

  const startItem = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, totalItems);

  return (
    <div className="admin-pagination">
      <div className="admin-pagination-inner">
        <div>
          <p className="admin-pagination-summary">
            Showing <strong>{startItem}</strong> to{' '}
            <strong>{endItem}</strong> of{' '}
            <strong>{totalItems}</strong> results
          </p>
        </div>
        <div className="admin-pagination-controls">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            className="admin-page-btn"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="admin-page-label">
            Page {page} of {totalPages || 1}
          </span>
          <button
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            className="admin-page-btn"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
