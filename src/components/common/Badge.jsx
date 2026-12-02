import React from 'react';

export default function Badge({ children, variant = 'default', size = 'sm' }) {
  const sizeClass = size === 'xs' ? 'admin-badge--xs' : 'admin-badge--sm';
  const validVariants = [
    'default',
    'primary',
    'success',
    'warning',
    'danger',
    'critical',
    'info',
    'purple',
  ];
  const variantClass = validVariants.includes(variant)
    ? `admin-badge--${variant}`
    : 'admin-badge--default';

  return (
    <span className={`admin-badge ${sizeClass} ${variantClass}`}>
      {children}
    </span>
  );
}
