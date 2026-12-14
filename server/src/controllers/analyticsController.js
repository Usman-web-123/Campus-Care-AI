import {
  getFullAnalyticsDashboard,
  getLiveVisitorSummary,
  recordVisitorHeartbeat
} from '../services/analyticsService.js';

export async function postHeartbeat(req, res, next) {
  try {
    const data = await recordVisitorHeartbeat({
      sessionId: req.body.sessionId,
      path: req.body.path,
      userId: req.body.userId || null,
      role: req.body.role || 'guest',
      isNewView: Boolean(req.body.isNewView)
    });
    return res.json({ success: true, data, message: 'Heartbeat recorded.' });
  } catch (err) {
    next(err);
  }
}

export async function getLiveVisitors(req, res, next) {
  try {
    const data = await getLiveVisitorSummary();
    return res.json({ success: true, data, message: 'Live visitor metrics retrieved.' });
  } catch (err) {
    next(err);
  }
}

export async function getAnalyticsOverview(req, res, next) {
  try {
    const data = await getFullAnalyticsDashboard();
    return res.json({ success: true, data, message: 'Analytics overview retrieved.' });
  } catch (err) {
    next(err);
  }
}
