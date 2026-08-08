import React from 'react';
import { getPriorityConfig } from '../../utils/formatters';
import { AlertTriangle, Clock, Flame } from 'lucide-react';

export default function PriorityBadge({ priority = 'normal' }) {
  const p = (priority || 'normal').toLowerCase();
  const config = getPriorityConfig(p);

  return (
    <span className={`priority-pill ${config.badgeClass}`}>
      {p === 'critical' && <Flame className="w-3 h-3 text-red-600 flex-shrink-0 animate-bounce" />}
      {p === 'urgent' && <AlertTriangle className="w-3 h-3 text-amber-600 flex-shrink-0" />}
      {p === 'normal' && <Clock className="w-3 h-3 text-slate-400 flex-shrink-0" />}
      <span>{config.label}</span>
    </span>
  );
}
