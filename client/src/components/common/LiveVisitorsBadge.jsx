import React, { useEffect, useState } from 'react';
import { Eye } from 'lucide-react';
import { api } from '../../services/api';

export default function LiveVisitorsBadge({ compact = false }) {
  const [stats, setStats] = useState({ liveVisitors: 1, totalVisits: 1 });

  useEffect(() => {
    let active = true;

    const loadLive = () => {
      api
        .get('/analytics/live')
        .then((res) => {
          if (active && res.data) setStats(res.data);
        })
        .catch(() => {});
    };

    const onUpdated = (e) => {
      if (active && e.detail) setStats(e.detail);
    };

    loadLive();
    window.addEventListener('campuscare:visitors-updated', onUpdated);
    const timer = setInterval(loadLive, 15000);

    return () => {
      active = false;
      window.removeEventListener('campuscare:visitors-updated', onUpdated);
      clearInterval(timer);
    };
  }, []);

  return (
    <div
      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-200 shadow-xs text-xs font-semibold text-navy-900 whitespace-nowrap"
      title={`Peak concurrent visitors: ${stats.peakConcurrentVisitors || stats.liveVisitors}`}
    >
      <span className="relative flex h-2 w-2 shrink-0">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
      </span>
      <span>
        {stats.liveVisitors} {compact ? 'Live' : stats.liveVisitors === 1 ? 'Live Visitor' : 'Live Visitors'}
      </span>
      <span className="text-slate-300">•</span>
      <span className="inline-flex items-center gap-1 text-slate-600 font-medium">
        <Eye className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        {stats.totalVisits} {compact ? 'Visited' : 'Total Visited'}
      </span>
    </div>
  );
}
