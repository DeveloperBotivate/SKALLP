import React from 'react';
import { getStatusConfig } from '../../utils/formatters';

export default function StatusBadge({ status, showSubLabel = false, size = 'sm' }) {
  const config = getStatusConfig(status);
  
  const sizeClasses = size === 'xs' 
    ? 'text-[11px] px-2 py-0.5' 
    : size === 'lg' 
      ? 'text-sm px-3.5 py-1.5 font-semibold' 
      : 'text-xs px-2.5 py-1';

  return (
    <div className="inline-flex flex-col">
      <span className={`status-pill ${config.badgeClass} ${sizeClasses}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${config.dotClass} flex-shrink-0 animate-pulse`} />
        <span>{config.label}</span>
      </span>
      {showSubLabel && config.subLabel && (
        <span className="text-[10px] text-slate-500 mt-0.5 ml-3 font-medium">
          {config.subLabel}
        </span>
      )}
    </div>
  );
}
