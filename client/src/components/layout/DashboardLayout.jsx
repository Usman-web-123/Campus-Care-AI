import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, Menu } from 'lucide-react';
import Sidebar from './Sidebar';
import NotificationBell from '../common/NotificationBell';
import LiveVisitorsBadge from '../common/LiveVisitorsBadge';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

export default function DashboardLayout({ title, subtitle, children }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let active = true;
    const loadUnread = () => {
      api
        .get('/notifications')
        .then((res) => {
          if (active) setUnreadCount(res.data.unreadCount || 0);
        })
        .catch(() => {});
    };
    loadUnread();
    window.addEventListener('campuscare:notifications-updated', loadUnread);
    const intervalId = setInterval(loadUnread, 30000);
    return () => {
      active = false;
      window.removeEventListener('campuscare:notifications-updated', loadUnread);
      clearInterval(intervalId);
    };
  }, [title]);

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <Sidebar unreadCount={unreadCount} />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setMobileOpen(false)} />
          <div className="relative w-72 max-w-[85vw] h-full z-10">
            <Sidebar unreadCount={unreadCount} onClose={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="flex items-center justify-between gap-4 max-w-7xl mx-auto">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                aria-label="Open Menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <h1 className="text-lg sm:text-xl font-bold text-navy-900 truncate">{title}</h1>
                {subtitle && <p className="text-xs sm:text-sm text-slate-500 truncate">{subtitle}</p>}
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="hidden sm:block">
                <LiveVisitorsBadge compact />
              </div>
              <NotificationBell />
              {user?.role === 'student' && (
                <button
                  type="button"
                  onClick={() => navigate('/student/assistant')}
                  className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition-colors"
                >
                  <Bot className="w-4 h-4" />
                  AI Assistant
                </button>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
