import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { 
  Building2, Search, Bell, User, LogOut, CheckCircle2, AlertTriangle, Menu, X
} from 'lucide-react';

export default function Navbar({ onOpenSearch, toggleMobileSidebar }) {
  const { user, logout, switchPersona, personas } = useAuth();
  const { notifications, unreadCount, markAsRead } = useNotifications();
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          
          {/* Brand Logo & Title */}
          <div className="flex items-center gap-3">
            <button
              onClick={toggleMobileSidebar}
              className="md:hidden p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-black text-sm text-white shadow-md shadow-blue-500/20">
                SKA
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm tracking-tight text-white">SKALLP Payment</span>
                  <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-blue-900/60 text-blue-300 border border-blue-700/50">
                    v1.0
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Global Search Trigger */}
          <div className="hidden sm:flex items-center flex-1 max-w-md mx-8">
            <button
              onClick={onOpenSearch}
              className="w-full flex items-center justify-between px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800 hover:border-slate-600 text-xs transition-all"
            >
              <span className="flex items-center gap-2">
                <Search className="w-3.5 h-3.5 text-slate-400" />
                <span>Search Vendor, Bill ID, Invoice No...</span>
              </span>
              <kbd className="hidden sm:inline-block text-[10px] font-mono bg-slate-900 px-1.5 py-0.5 rounded border border-slate-700 text-slate-400">
                Ctrl K
              </kbd>
            </button>
          </div>

          {/* Right Control Section */}
          <div className="flex items-center gap-3">
            
            {/* Persona Quick Switcher */}
            <div className="relative">
              <select
                value={user?.role || ''}
                onChange={(e) => switchPersona(e.target.value)}
                className="bg-slate-800 text-white text-xs font-semibold px-2.5 py-1 rounded-md border border-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
              >
                {personas.map((p) => (
                  <option key={p.role} value={p.role}>
                    {p.name} ({p.role.replace(/_/g, ' ').toUpperCase()})
                  </option>
                ))}
              </select>
            </div>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-slate-800 relative transition-colors"
                title="Workflow Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-[10px] font-bold flex items-center justify-center text-white animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notifications Dropdown */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 rounded-lg bg-white text-slate-900 shadow-xl border border-slate-200 z-50 overflow-hidden">
                  <div className="p-3 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                    <span className="font-bold text-xs">Notifications</span>
                    <span className="text-[10px] font-mono text-slate-500">{notifications.length} alerts</span>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-xs text-slate-400">No new notifications</div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          onClick={() => markAsRead(n.id)}
                          className={`p-3 text-xs hover:bg-slate-50 cursor-pointer ${!n.is_read ? 'bg-blue-50/50 font-medium' : 'text-slate-600'}`}
                        >
                          <div className="font-bold text-slate-800 text-[11px] mb-0.5">{n.title}</div>
                          <div className="text-slate-600 text-[11px] leading-snug">{n.message}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Logout Button */}
            <button
              onClick={logout}
              className="p-1.5 rounded-md text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>

          </div>
        </div>
      </div>
    </header>
  );
}
