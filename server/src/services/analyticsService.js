import os from 'node:os';
import { VisitorSession } from '../models/VisitorSession.js';
import { SiteTrafficStats } from '../models/SiteTrafficStats.js';
import { CampusResource } from '../models/CampusResource.js';
import { Ticket } from '../models/Ticket.js';
import { getAdminAnalytics } from './ticketService.js';
import { getCampusPulse } from './intelligenceService.js';
import { getCached, setCached, getCacheStats, invalidateCache } from '../utils/cache.js';
import { getTelemetryMetrics } from '../middleware/telemetryMiddleware.js';
import { getDbStatus } from '../config/db.js';
import { env } from '../config/env.js';

const ACTIVE_WINDOW_MS = 60 * 1000; // Active if heartbeat seen within last 60s

function getCurrentHourInfo(date = new Date()) {
  const isoHour = date.toISOString().slice(0, 13);
  const label = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }).slice(0, 2) + ':00';
  return { hourKey: isoHour, label };
}

export async function recordVisitorHeartbeat({ sessionId, path = '/', userId = null, role = 'guest', isNewView = false }) {
  const cleanSessionId = String(sessionId || '').trim().slice(0, 100);
  if (!cleanSessionId) {
    const err = new Error('sessionId is required.');
    err.status = 400;
    throw err;
  }

  const now = new Date();
  const cleanPath = String(path || '/').slice(0, 150);

  const existing = await VisitorSession.findOne({ sessionId: cleanSessionId }).lean();
  const isFirstEverSession = !existing;

  await VisitorSession.findOneAndUpdate(
    { sessionId: cleanSessionId },
    {
      $set: {
        lastSeenAt: now,
        currentPath: cleanPath,
        role: role || 'guest',
        ...(userId ? { userId } : {})
      },
      $setOnInsert: {
        firstSeenAt: now
      },
      $inc: {
        pageViews: isNewView && !isFirstEverSession ? 1 : 0
      }
    },
    { upsert: true, new: true }
  );

  const activeCutoff = new Date(now.getTime() - ACTIVE_WINDOW_MS);
  const liveVisitors = await VisitorSession.countDocuments({ lastSeenAt: { $gte: activeCutoff } });

  const { hourKey, label } = getCurrentHourInfo(now);
  let traffic = await SiteTrafficStats.findOneAndUpdate(
    { key: 'global' },
    {
      $setOnInsert: { key: 'global' },
      $inc: {
        totalUniqueVisitors: isFirstEverSession ? 1 : 0,
        totalPageViews: isFirstEverSession || isNewView ? 1 : 0
      },
      $max: {
        peakConcurrentVisitors: liveVisitors
      }
    },
    { upsert: true, new: true }
  );

  if (isFirstEverSession || isNewView) {
    const bucketIdx = (traffic.hourlyBuckets || []).findIndex((b) => b.hourKey === hourKey);
    if (bucketIdx >= 0) {
      traffic.hourlyBuckets[bucketIdx].visits += isFirstEverSession ? 1 : 0;
      traffic.hourlyBuckets[bucketIdx].pageViews += 1;
    } else {
      traffic.hourlyBuckets.push({
        hourKey,
        label,
        visits: isFirstEverSession ? 1 : 0,
        pageViews: 1
      });
      if (traffic.hourlyBuckets.length > 24) {
        traffic.hourlyBuckets = traffic.hourlyBuckets.slice(-24);
      }
    }
    await traffic.save();
  }

  invalidateCache('analytics:live');

  return {
    liveVisitors,
    totalVisits: traffic.totalUniqueVisitors,
    totalPageViews: traffic.totalPageViews,
    peakConcurrentVisitors: Math.max(traffic.peakConcurrentVisitors, liveVisitors)
  };
}

export async function getLiveVisitorSummary() {
  const cached = getCached('analytics:live');
  if (cached) return cached;

  const activeCutoff = new Date(Date.now() - ACTIVE_WINDOW_MS);
  const [liveVisitors, activePages, traffic] = await Promise.all([
    VisitorSession.countDocuments({ lastSeenAt: { $gte: activeCutoff } }),
    VisitorSession.aggregate([
      { $match: { lastSeenAt: { $gte: activeCutoff } } },
      { $group: { _id: '$currentPath', count: { $sum: 1 } } },
      { $project: { path: '$_id', count: 1, _id: 0 } },
      { $sort: { count: -1 } },
      { $limit: 8 }
    ]),
    SiteTrafficStats.findOne({ key: 'global' }).lean()
  ]);

  const result = {
    liveVisitors,
    totalVisits: traffic?.totalUniqueVisitors || liveVisitors,
    totalPageViews: traffic?.totalPageViews || liveVisitors,
    peakConcurrentVisitors: Math.max(traffic?.peakConcurrentVisitors || 0, liveVisitors),
    activePages
  };

  setCached('analytics:live', result, 5000);
  return result;
}

export async function getFullAnalyticsDashboard() {
  const cached = getCached('analytics:overview');
  if (cached) return cached;

  const [liveSummary, trafficDoc, adminAnalytics, pulse, resources, priorityAgg, statusAgg] =
    await Promise.all([
      getLiveVisitorSummary(),
      SiteTrafficStats.findOne({ key: 'global' }).lean(),
      getAdminAnalytics(),
      getCampusPulse(),
      CampusResource.find().lean(),
      Ticket.aggregate([
        { $group: { _id: '$priority', count: { $sum: 1 } } },
        { $project: { priority: '$_id', count: 1, _id: 0 } }
      ]),
      Ticket.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
        { $project: { status: '$_id', count: 1, _id: 0 } }
      ])
    ]);

  const totalCapacity = resources.reduce((sum, r) => sum + (r.capacity || 0), 0);
  const totalOccupied = resources.reduce((sum, r) => sum + (r.occupiedCount || 0), 0);
  const resourceUtilizationPct = totalCapacity > 0 ? Math.round((totalOccupied / totalCapacity) * 100) : 0;

  const mem = process.memoryUsage();
  const telemetry = getTelemetryMetrics();
  const cacheStats = getCacheStats();
  const dbStatus = getDbStatus();

  const payload = {
    traffic: {
      ...liveSummary,
      hourlyBuckets: trafficDoc?.hourlyBuckets || []
    },
    operations: {
      ...adminAnalytics,
      byPriority: priorityAgg,
      byStatus: statusAgg,
      pulseSummary: pulse.summary,
      resourceUtilizationPct,
      totalResources: resources.length
    },
    scaling: {
      workerPid: process.pid,
      cpuCores: os.cpus().length,
      clusteringSupported: Boolean(env.mongodbUri),
      clusteringMode: process.env.CLUSTER_WORKER ? 'Multi-Core Worker' : 'Single Node Process',
      memoryRssMb: Math.round(mem.rss / (1024 * 1024)),
      heapUsedMb: Math.round(mem.heapUsed / (1024 * 1024)),
      uptimeSeconds: Math.round(process.uptime()),
      requestsPerMinute: telemetry.requestsPerMinute,
      avgLatencyMs: telemetry.avgLatencyMs,
      cacheHitRatePercent: cacheStats.hitRatePercent,
      cacheEntries: cacheStats.entries,
      compressionEnabled: true,
      dbMode: dbStatus.mode,
      dbConnected: dbStatus.connected
    }
  };

  setCached('analytics:overview', payload, 10000);
  return payload;
}
