import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Bot,
  CheckCircle2,
  Cpu,
  Database,
  Eye,
  Gauge,
  Globe,
  HardDrive,
  Loader2,
  Lock,
  RefreshCw,
  Server,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
  Zap
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatCard from '../../components/common/StatCard';
import { PriorityBadge, StatusBadge } from '../../components/common/StatusBadge';
import { api } from '../../services/api';

export default function AdminDashboard() {
  const [overview, setOverview] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const loadAnalytics = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const [ovRes, tRes] = await Promise.all([
        api.get('/analytics/overview'),
        api.get('/tickets', { params: { limit: 50 } })
      ]);
      setOverview(ovRes.data);
      setTickets(tRes.data.tickets || []);
      setLastUpdated(new Date());
    } catch {
      // ignore transient poll errors
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics(false);
  }, [loadAnalytics]);

  useEffect(() => {
    if (!autoRefresh) return undefined;
    const id = setInterval(() => loadAnalytics(false), 10000);
    return () => clearInterval(id);
  }, [autoRefresh, loadAnalytics]);

  if (loading) {
    return (
      <DashboardLayout title="Analytics & Scaling Console" subtitle="Live visitors, operations & infrastructure telemetry">
        <div className="p-12 flex items-center justify-center gap-2 text-sm text-slate-400">
          <Loader2 className="w-5 h-5 animate-spin" />
          Loading live analytics...
        </div>
      </DashboardLayout>
    );
  }

  const traffic = overview?.traffic || {
    liveVisitors: 0,
    totalVisits: 0,
    totalPageViews: 0,
    peakConcurrentVisitors: 0,
    activePages: [],
    hourlyBuckets: []
  };
  const ops = overview?.operations || {};
  const stats = ops.stats || { total: 0, open: 0, inProgress: 0, resolved: 0, avgConfidence: 0, byDepartment: [] };
  const scaling = overview?.scaling || {};
  const maxDeptTotal = Math.max(1, ...(stats.byDepartment || []).map((d) => d.total));
  const maxHourlyViews = Math.max(1, ...(traffic.hourlyBuckets || []).map((b) => b.pageViews || 0));

  return (
    <DashboardLayout
      title="Analytics, Live Traffic & Scaling Console"
      subtitle="Real-time visitor monitoring, AI triage metrics, and server scaling telemetry"
    >
      <div className="space-y-6">
        {/* Live Controls Bar */}
        <div className="bg-white rounded-2xl border border-slate-200 px-5 py-3.5 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-2 font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Live Telemetry Active
            </span>
            {lastUpdated && (
              <span className="text-slate-500">
                Last updated: {lastUpdated.toLocaleTimeString()}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="accent-emerald-600 w-3.5 h-3.5"
              />
              Auto-refresh (10s)
            </label>
            <button
              type="button"
              onClick={() => loadAnalytics(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh Now
            </button>
          </div>
        </div>

        {/* Live Visitor & Traffic KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Live Visitors Online"
            value={traffic.liveVisitors}
            subtitle={`Peak concurrent: ${traffic.peakConcurrentVisitors}`}
            icon={Users}
            tone="emerald"
          />
          <StatCard
            title="Total Visitors Visited"
            value={traffic.totalVisits}
            subtitle={`${traffic.totalPageViews} total page views`}
            icon={Eye}
            tone="blue"
          />
          <StatCard
            title="Total Campus Tickets"
            value={stats.total}
            subtitle={`${stats.open} open • ${stats.inProgress} in progress • ${stats.resolved} resolved`}
            icon={Ticket}
            tone="navy"
          />
          <StatCard
            title="AI Routing Confidence"
            value={`${stats.avgConfidence}%`}
            subtitle={`Quality verified: ${ops.resolutionQuality?.avgQualityScore ?? 90}%`}
            icon={Sparkles}
            tone="amber"
          />
        </div>

        {/* Hourly Traffic Chart + Active Pages Live Feed */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-navy-900">Live Traffic & Page Views Trend</h3>
                <p className="text-xs text-slate-500">Hourly visitor sessions and page views</p>
              </div>
              <Globe className="w-5 h-5 text-emerald-600" />
            </div>

            {(traffic.hourlyBuckets || []).length === 0 ? (
              <p className="py-10 text-center text-xs text-slate-400">
                Waiting for visitor heartbeats to populate hourly chart...
              </p>
            ) : (
              <div className="flex items-end gap-2 h-44 pt-4 border-b border-slate-200 px-1">
                {traffic.hourlyBuckets.map((b) => {
                  const pct = Math.max(10, Math.round(((b.pageViews || 0) / maxHourlyViews) * 100));
                  return (
                    <div key={b.hourKey} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                      <span className="text-[10px] font-bold text-navy-900">{b.pageViews}</span>
                      <div
                        className="w-full max-w-[36px] rounded-t-lg bg-emerald-500 hover:bg-emerald-600 transition-all"
                        style={{ height: `${pct}%` }}
                        title={`${b.label}: ${b.visits} visits, ${b.pageViews} page views`}
                      />
                      <span className="text-[10px] text-slate-500 font-medium">{b.label}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-navy-900">Active Pages Right Now</h3>
                <p className="text-xs text-slate-500">Routes with active visitors in the last 60s</p>
              </div>
              <Activity className="w-5 h-5 text-emerald-600" />
            </div>

            {(traffic.activePages || []).length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-400">No active visitor pages right now.</p>
            ) : (
              <div className="space-y-2.5">
                {traffic.activePages.map((p) => (
                  <div
                    key={p.path}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs"
                  >
                    <span className="font-mono font-semibold text-navy-900 truncate">{p.path}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                      {p.count} {p.count === 1 ? 'visitor' : 'visitors'}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500">Campus Resource Occupancy</span>
              <span className="font-bold text-navy-900">
                {ops.resourceUtilizationPct ?? 0}% across {ops.totalResources ?? 0} spaces
              </span>
            </div>
          </div>
        </div>

        {/* Scaling & Performance Telemetry + Department Workload */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-navy-900">Scaling & Infrastructure Telemetry</h3>
                <p className="text-xs text-slate-500">Caching, compression, clustering, and throughput</p>
              </div>
              <Server className="w-5 h-5 text-emerald-600" />
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-emerald-600" />
                  Throughput
                </span>
                <p className="mt-1 font-bold text-sm text-navy-900">
                  {scaling.requestsPerMinute ?? 0} req/min
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Gauge className="w-3.5 h-3.5 text-emerald-600" />
                  Avg API Latency
                </span>
                <p className="mt-1 font-bold text-sm text-navy-900">{scaling.avgLatencyMs ?? 0} ms</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <HardDrive className="w-3.5 h-3.5 text-emerald-600" />
                  TTL Cache Hit Rate
                </span>
                <p className="mt-1 font-bold text-sm text-navy-900">
                  {scaling.cacheHitRatePercent ?? 0}% ({scaling.cacheEntries ?? 0} keys)
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-emerald-600" />
                  Worker & Memory
                </span>
                <p className="mt-1 font-bold text-sm text-navy-900">
                  {scaling.heapUsedMb ?? 0} MB heap • {scaling.cpuCores ?? 1} CPU cores
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-emerald-600" />
                  Database Mode
                </span>
                <p className="mt-1 font-bold text-navy-900 truncate">{scaling.dbMode || 'connected'}</p>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/80">
                <span className="text-emerald-900 flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                  Scaling Readiness
                </span>
                <p className="mt-1 font-bold text-emerald-800">
                  Gzip ON • {scaling.clusteringMode}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-navy-900">Department Workload & SLA Distribution</h3>
            <div className="space-y-3">
              {(stats.byDepartment || []).map((d) => (
                <div key={d.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">{d.name}</span>
                    <span className="text-slate-500">
                      {d.total} total • {d.resolved} resolved • {d.slaHours}h SLA
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-navy-900 transition-all"
                      style={{ width: `${Math.round((d.total / maxDeptTotal) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">Languages:</span>
              {(ops.byLanguage || []).map((l) => (
                <span
                  key={l.language}
                  className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-navy-900 border border-blue-200"
                >
                  {l.language}: {l.count}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* All Tickets (Confidential Counselling Protected) */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-navy-900">All University Support Tickets</h3>
              <p className="text-xs text-slate-500">
                Privacy guardrail active: sensitive Student Counselling contents are masked for administrators.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5" />
              Counselling Privacy Enforced
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3 font-semibold">Ticket ID</th>
                  <th className="px-5 py-3 font-semibold">Student</th>
                  <th className="px-5 py-3 font-semibold">Department</th>
                  <th className="px-5 py-3 font-semibold">Summary</th>
                  <th className="px-5 py-3 font-semibold">Priority</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tickets.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono font-bold text-xs text-navy-900 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        {t.isConfidential && <Lock className="w-3.5 h-3.5 text-emerald-600" />}
                        {t.ticketCode}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-700 whitespace-nowrap">{t.studentName}</td>
                    <td className="px-5 py-3.5 text-xs font-semibold text-navy-900 whitespace-nowrap">
                      {t.departmentName}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600 max-w-md truncate">{t.aiSummary}</td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <PriorityBadge priority={t.priority} />
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <StatusBadge status={t.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* AI Classification Audit Logs */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
            <Bot className="w-4 h-4 text-emerald-600" />
            <h3 className="text-base font-bold text-navy-900">Recent AI Classification Audit Logs</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3 font-semibold">User</th>
                  <th className="px-5 py-3 font-semibold">Input Text</th>
                  <th className="px-5 py-3 font-semibold">Routed Department</th>
                  <th className="px-5 py-3 font-semibold">Provider</th>
                  <th className="px-5 py-3 font-semibold">Confidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(ops.recentAuditLogs || []).map((log) => (
                  <tr key={log.id}>
                    <td className="px-5 py-3 font-medium text-slate-800 whitespace-nowrap">{log.userName}</td>
                    <td className="px-5 py-3 text-slate-600 max-w-sm truncate">{log.inputText}</td>
                    <td className="px-5 py-3 font-semibold text-navy-900 whitespace-nowrap">{log.department}</td>
                    <td className="px-5 py-3 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium">
                        {log.providerUsed}
                      </span>
                    </td>
                    <td className="px-5 py-3 font-semibold text-emerald-700">
                      {Math.round((log.confidence || 0) * 100)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
