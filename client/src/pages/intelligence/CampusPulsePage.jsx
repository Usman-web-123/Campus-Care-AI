import React, { useEffect, useState } from 'react';
import { Activity, AlertOctagon, AlertTriangle, CheckCircle2, Flame, Loader2, ShieldAlert, TrendingUp } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatCard from '../../components/common/StatCard';
import { PriorityBadge, StatusBadge } from '../../components/common/StatusBadge';
import { api } from '../../services/api';

const SEVERITY_STYLE = {
  CRITICAL: 'bg-rose-50 text-rose-700 border-rose-200',
  WARNING: 'bg-amber-50 text-amber-700 border-amber-200',
  WATCH: 'bg-blue-50 text-blue-700 border-blue-200'
};

export default function CampusPulsePage() {
  const [pulse, setPulse] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/intelligence/pulse')
      .then((res) => setPulse(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout
      title="Campus Pulse — Problem Detection"
      subtitle="AI-powered early detection of repeated student complaints and emerging campus hotspots"
    >
      {loading ? (
        <div className="p-12 flex items-center justify-center gap-2 text-sm text-slate-400">
          <Loader2 className="w-5 h-5 animate-spin" />
          Scanning campus ticket patterns...
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Campus Health"
              value={pulse?.summary?.campusHealthStatus || 'Healthy'}
              subtitle={`${pulse?.summary?.totalTicketsScanned || 0} non-confidential tickets scanned`}
              icon={Activity}
              tone={pulse?.summary?.criticalAlerts > 0 ? 'rose' : 'emerald'}
            />
            <StatCard
              title="Critical Hotspots"
              value={pulse?.summary?.criticalAlerts || 0}
              subtitle="Repeated active complaint spikes"
              icon={AlertOctagon}
              tone="rose"
            />
            <StatCard
              title="Warning Clusters"
              value={pulse?.summary?.warningAlerts || 0}
              subtitle="Emerging recurring issues"
              icon={AlertTriangle}
              tone="amber"
            />
            <StatCard
              title="Detected Patterns"
              value={pulse?.summary?.detectedClusters || 0}
              subtitle="Grouped by department & intent"
              icon={TrendingUp}
              tone="navy"
            />
          </div>

          <div className="space-y-4">
            {(pulse?.hotspots || []).length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
                No repeated complaint clusters detected yet.
              </div>
            ) : (
              pulse.hotspots.map((spot) => (
                <div
                  key={spot.id}
                  className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                            SEVERITY_STYLE[spot.severity] || SEVERITY_STYLE.WATCH
                          }`}
                        >
                          <Flame className="w-3.5 h-3.5" />
                          {spot.severity}
                        </span>
                        <span className="text-xs font-semibold text-slate-500">{spot.departmentName}</span>
                      </div>
                      <h3 className="text-lg font-bold text-navy-900">{spot.intent}</h3>
                    </div>

                    <div className="flex items-center gap-4 text-xs">
                      <div className="text-right">
                        <span className="block text-slate-400">Complaints</span>
                        <span className="font-bold text-base text-navy-900">
                          {spot.totalCount} ({spot.sharePercent}%)
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="block text-slate-400">Active / Resolved</span>
                        <span className="font-semibold text-slate-800">
                          {spot.activeCount} active • {spot.resolvedCount} resolved
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-blue-50/70 border border-blue-200/80 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-navy-900">
                    <ShieldAlert className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold block">AI Early-Warning Preventive Action</span>
                      <p className="mt-0.5 text-slate-700">{spot.recommendedAction}</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Recent Matching Tickets
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {spot.samples.map((s) => (
                        <div key={s.ticketCode} className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 text-xs space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono font-bold text-navy-900">{s.ticketCode}</span>
                            <StatusBadge status={s.status} />
                          </div>
                          <p className="text-slate-700 line-clamp-2">{s.summary}</p>
                          <PriorityBadge priority={s.priority} />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-2.5 text-xs text-emerald-900">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>
              <strong>Privacy Preserved:</strong> Confidential Student Counselling tickets are excluded from Campus Pulse public cluster summaries.
            </span>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
