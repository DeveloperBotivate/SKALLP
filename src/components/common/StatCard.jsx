import React from 'react';

export default function StatCard({ title, value, subtitle, icon: Icon, color = 'blue', onClick, active = false }) {
  const colorMap = {
    blue: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
    emerald: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
    amber: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
    red: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' },
    purple: { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
    slate: { bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-300' }
  };

  const current = colorMap[color] || colorMap.blue;

  return (
    <div
      onClick={onClick}
      className={`classic-card p-4 transition-all duration-150 ${
        onClick ? 'cursor-pointer hover:border-slate-400 hover:shadow-sm' : ''
      } ${active ? `border-2 ${current.border} shadow-sm bg-slate-50/50` : ''}`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1 tracking-tight">{value}</h3>
        </div>
        {Icon && (
          <div className={`p-2.5 rounded-lg ${current.bg} ${current.text} flex items-center justify-center`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
      {subtitle && (
        <p className="text-xs text-slate-500 mt-2 font-medium flex items-center gap-1">
          {subtitle}
        </p>
      )}
    </div>
  );
}
