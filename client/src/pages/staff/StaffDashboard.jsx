import React, { useEffect, useState } from 'react';
import {
  ArrowRightLeft,
  CheckCircle2,
  Clock,
  Inbox,
  Loader2,
  Lock,
  Send,
  Ticket
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatCard from '../../components/common/StatCard';
import { PriorityBadge, StatusBadge } from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

export default function StaffDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, open: 0, inProgress: 0, resolved: 0 });
  const [tickets, setTickets] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [selected, setSelected] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [replyText, setReplyText] = useState('');
  const [rerouteDept, setRerouteDept] = useState('');
  const [saving, setSaving] = useState(false);

  async function loadAll() {
    setLoading(true);
    try {
      const [statsRes, ticketsRes, deptRes] = await Promise.all([
        api.get('/tickets/stats'),
        api.get('/tickets', { params: { status: statusFilter } }),
        api.get('/departments')
      ]);
      setStats(statsRes.data);
      const list = ticketsRes.data.tickets || [];
      setTickets(list);
      setDepartments(deptRes.data.departments || []);
      if (selected) {
        const refreshed = list.find((t) => t.id === selected.id);
        setSelected(refreshed || list[0] || null);
      } else if (list.length > 0) {
        setSelected(list[0]);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  async function handleStatusChange(newStatus) {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await api.patch(`/tickets/${selected.id}/status`, { status: newStatus });
      setSelected(res.data.ticket);
      await loadAll();
    } finally {
      setSaving(false);
    }
  }

  async function handleReroute() {
    if (!selected || !rerouteDept) return;
    setSaving(true);
    try {
      await api.patch(`/tickets/${selected.id}/reroute`, {
        departmentName: rerouteDept,
        reason: `Rerouted by ${user.fullName} to ${rerouteDept}.`
      });
      setRerouteDept('');
      setSelected(null);
      await loadAll();
    } finally {
      setSaving(false);
    }
  }

  async function handleReply(e) {
    e.preventDefault();
    if (!selected || !replyText.trim()) return;
    setSaving(true);
    try {
      const res = await api.post(`/tickets/${selected.id}/comments`, { message: replyText });
      setSelected(res.data.ticket);
      setReplyText('');
      await loadAll();
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardLayout
      title={`${user?.departmentName || 'Department'} Queue`}
      subtitle="Review AI-routed student requests, update statuses, or reroute misclassified tickets"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Department Total" value={stats.total} icon={Ticket} tone="navy" />
          <StatCard title="Pending" value={stats.open} icon={Clock} tone="amber" />
          <StatCard title="In Progress" value={stats.inProgress} icon={Inbox} tone="blue" />
          <StatCard title="Resolved" value={stats.resolved} icon={CheckCircle2} tone="emerald" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Ticket Queue List */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-navy-900">Incoming Tickets</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700"
              >
                <option value="All">All Statuses</option>
                <option value="OPEN">Pending</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolved</option>
                <option value="ESCALATED">Escalated</option>
              </select>
            </div>

            <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
              {loading ? (
                <div className="p-8 flex items-center justify-center gap-2 text-xs text-slate-400">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Loading queue...
                </div>
              ) : tickets.length === 0 ? (
                <p className="p-8 text-center text-xs text-slate-500">
                  No tickets in this queue filter.
                </p>
              ) : (
                tickets.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelected(t)}
                    className={`w-full text-left p-4 hover:bg-slate-50 transition-colors ${
                      selected?.id === t.id ? 'bg-blue-50/60 border-l-4 border-navy-900' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-xs text-navy-900 inline-flex items-center gap-1">
                        {t.isConfidential && <Lock className="w-3 h-3 text-emerald-600" />}
                        {t.ticketCode}
                      </span>
                      <StatusBadge status={t.status} />
                    </div>
                    <p className="mt-1.5 text-xs font-semibold text-slate-900 line-clamp-2">
                      {t.aiSummary}
                    </p>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                      <span>{t.studentName}</span>
                      <PriorityBadge priority={t.priority} />
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Selected Ticket Detail & Actions */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            {!selected ? (
              <div className="h-full flex items-center justify-center text-sm text-slate-400 py-16">
                Select a ticket from the left queue to inspect and resolve.
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-base text-navy-900">
                        {selected.ticketCode}
                      </span>
                      <PriorityBadge priority={selected.priority} />
                      <StatusBadge status={selected.status} />
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Student: <strong className="text-slate-700">{selected.studentName}</strong> ({selected.studentCode || selected.studentEmail}) • Language: {selected.detectedLanguage} • AI Confidence: {Math.round((selected.aiConfidence || 0) * 100)}%
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {['OPEN', 'IN_PROGRESS', 'RESOLVED', 'ESCALATED'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        disabled={saving || selected.status === st}
                        onClick={() => handleStatusChange(st)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                          selected.status === st
                            ? 'bg-navy-900 text-white border-navy-900'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {st.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Original Student Message
                  </p>
                  <p className="text-sm text-slate-800">{selected.originalMessage}</p>
                  <p className="text-xs text-slate-500 pt-1">
                    <strong>AI Summary:</strong> {selected.aiSummary}
                  </p>
                </div>

                {/* Reroute Tool */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 bg-blue-50/50 border border-blue-100 rounded-xl p-3">
                  <span className="text-xs font-semibold text-navy-900 flex items-center gap-1.5 shrink-0">
                    <ArrowRightLeft className="w-3.5 h-3.5 text-emerald-600" />
                    Misrouted? Transfer to:
                  </span>
                  <select
                    value={rerouteDept}
                    onChange={(e) => setRerouteDept(e.target.value)}
                    className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                  >
                    <option value="">-- Select Department --</option>
                    {departments
                      .filter((d) => d.name !== selected.departmentName)
                      .map((d) => (
                        <option key={d.id} value={d.name}>
                          {d.name}
                        </option>
                      ))}
                  </select>
                  <button
                    type="button"
                    disabled={!rerouteDept || saving}
                    onClick={handleReroute}
                    className="px-3 py-1.5 rounded-lg bg-navy-900 hover:bg-navy-800 disabled:bg-slate-300 text-white text-xs font-semibold"
                  >
                    Reroute
                  </button>
                </div>

                {/* Timeline */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Updates & Resolution Notes
                  </h4>
                  <div className="max-h-48 overflow-y-auto space-y-2.5 pr-1">
                    {(selected.updates || []).map((u, idx) => (
                      <div key={u.id || idx} className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 text-xs">
                        <div className="flex justify-between text-slate-500 mb-1">
                          <span className="font-semibold text-navy-900">{u.actorName}</span>
                          <span>{new Date(u.createdAt).toLocaleString()}</span>
                        </div>
                        <p className="text-slate-700">{u.comment}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <form onSubmit={handleReply} className="flex gap-2 pt-2 border-t border-slate-100">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write a response or resolution update to the student..."
                    className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <button
                    type="submit"
                    disabled={!replyText.trim() || saving}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white text-xs font-semibold"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Reply
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
