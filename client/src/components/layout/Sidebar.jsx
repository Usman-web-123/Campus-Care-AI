import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Bot,
  Ticket,
  Building2,
  Bell,
  UserCircle,
  LogOut,
  X,
  ShieldCheck,
  Inbox,
  Activity,
  BadgeCheck,
  FileDiff,
  CalendarClock,
  BookOpenCheck
} from 'lucide-react';
import Logo from '../common/Logo';
import { useAuth } from '../../context/AuthContext';

export default function Sidebar({ unreadCount = 0, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const studentNav = [
    { label: 'Dashboard', to: '/student/dashboard', icon: LayoutDashboard },
    { label: 'AI Campus Assistant', to: '/student/assistant', icon: Bot },
    { label: 'My Tickets', to: '/student/tickets', icon: Ticket },
    { label: 'Department Directory', to: '/student/departments', icon: Building2 },
    { label: 'Campus Pulse', to: '/student/pulse', icon: Activity },
    { label: 'Eligibility Checker', to: '/student/eligibility', icon: BadgeCheck },
    { label: 'Policy Impact', to: '/student/policies', icon: FileDiff },
    { label: 'Deadline Conflicts', to: '/student/deadlines', icon: CalendarClock },
    { label: 'Campus Resources', to: '/student/resources', icon: BookOpenCheck },
    { label: 'Notifications', to: '/student/notifications', icon: Bell, badge: unreadCount },
    { label: 'Profile', to: '/student/profile', icon: UserCircle }
  ];

  const staffNav = [
    { label: 'Department Queue', to: '/staff/dashboard', icon: Inbox },
    { label: 'Analytics & Traffic', to: '/staff/analytics', icon: LayoutDashboard },
    { label: 'Department Directory', to: '/staff/departments', icon: Building2 },
    { label: 'Campus Pulse', to: '/staff/pulse', icon: Activity },
    { label: 'Policy Impact', to: '/staff/policies', icon: FileDiff },
    { label: 'Deadline Conflicts', to: '/staff/deadlines', icon: CalendarClock },
    { label: 'Campus Resources', to: '/staff/resources', icon: BookOpenCheck },
    { label: 'Notifications', to: '/staff/notifications', icon: Bell, badge: unreadCount },
    { label: 'Profile', to: '/staff/profile', icon: UserCircle }
  ];

  const adminNav = [
    { label: 'Analytics Overview', to: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Department Directory', to: '/admin/departments', icon: Building2 },
    { label: 'Campus Pulse', to: '/admin/pulse', icon: Activity },
    { label: 'Policy Impact', to: '/admin/policies', icon: FileDiff },
    { label: 'Deadline Conflicts', to: '/admin/deadlines', icon: CalendarClock },
    { label: 'Campus Resources', to: '/admin/resources', icon: BookOpenCheck },
    { label: 'Notifications', to: '/admin/notifications', icon: Bell, badge: unreadCount },
    { label: 'Profile', to: '/admin/profile', icon: UserCircle }
  ];

  const navItems =
    user?.role === 'staff' ? staffNav : user?.role === 'admin' ? adminNav : studentNav;

  const roleBadge =
    user?.role === 'admin'
      ? 'Administrator'
      : user?.role === 'staff'
        ? user.departmentName || 'Department Staff'
        : `Student • ${user?.studentId || ''}`;

  return (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      <div className="px-5 py-5 border-b border-slate-100 flex items-center justify-between">
        <NavLink to="/" onClick={onClose}>
          <Logo size="sm" />
        </NavLink>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="px-4 py-4 border-b border-slate-100">
        <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-navy-900 text-white font-semibold text-sm flex items-center justify-center shrink-0">
              {user?.fullName
                ?.split(' ')
                .map((n) => n[0])
                .slice(0, 2)
                .join('')
                .toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">{user?.fullName}</p>
              <p className="text-xs text-slate-500 truncate">{roleBadge}</p>
            </div>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-navy-900 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              <span className="flex items-center gap-3">
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </span>
              {item.badge > 0 && (
                <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-emerald-500 text-white">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-100 space-y-2">
        <div className="px-3 py-2 rounded-xl bg-blue-50/70 border border-blue-100 flex items-center gap-2 text-xs text-navy-800">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>ServiceNow Track 1</span>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>
    </div>
  );
}
