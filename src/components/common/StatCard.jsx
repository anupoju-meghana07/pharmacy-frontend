import React from 'react';

export default function StatCard({
  title,
  value,
  subtext,
  icon: Icon,
  variant = 'emerald',
  badgeText,
  onClick,
}) {
  const validVariants = ['emerald', 'blue', 'amber', 'rose', 'purple'];
  const scheme = validVariants.includes(variant) ? variant : 'emerald';

  return (
    <div
      onClick={onClick}
      className={`admin-stat-card ${onClick ? 'is-clickable' : ''}`}
    >
      <div className="admin-stat-head">
        <span className="admin-stat-label">
          {title}
        </span>
        {Icon && (
          <div className={`admin-stat-icon-box admin-stat-icon-box--${scheme}`}>
            <Icon size={20} />
          </div>
        )}
      </div>
      <div className="admin-stat-val-row">
        <div className="admin-stat-val">{value}</div>
        {badgeText && (
          <span className={`admin-stat-tag admin-stat-tag--${scheme}`}>
            {badgeText}
          </span>
        )}
      </div>
      {subtext && <p className="admin-stat-sub">{subtext}</p>}
    </div>
  );
}
