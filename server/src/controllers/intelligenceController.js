import {
  analyzePolicyImpact,
  bookResource,
  cancelResourceBooking,
  createAcademicEvent,
  deleteAcademicEvent,
  evaluateEligibility,
  getCampusPulse,
  getDeadlinesAndConflicts,
  getEligibilityRules,
  listPolicyUpdates,
  listResources,
  updateResourceStatus
} from '../services/intelligenceService.js';

export async function campusPulse(req, res, next) {
  try {
    const data = await getCampusPulse();
    return res.json({ success: true, data, message: 'Campus Pulse computed.' });
  } catch (err) {
    next(err);
  }
}

export function eligibilityRules(req, res) {
  return res.json({
    success: true,
    data: { rules: getEligibilityRules() },
    message: 'Eligibility rules loaded.'
  });
}

export function checkEligibility(req, res, next) {
  try {
    const data = evaluateEligibility(req.body);
    return res.json({ success: true, data, message: 'Eligibility evaluated.' });
  } catch (err) {
    next(err);
  }
}

export async function getPolicies(req, res, next) {
  try {
    const policies = await listPolicyUpdates();
    return res.json({ success: true, data: { policies }, message: 'Policy updates loaded.' });
  } catch (err) {
    next(err);
  }
}

export async function analyzePolicy(req, res, next) {
  try {
    const policy = await analyzePolicyImpact({
      ...req.body,
      publishedBy: req.user.fullName
    });
    return res.status(201).json({
      success: true,
      data: { policy },
      message: 'Policy change impact analyzed.'
    });
  } catch (err) {
    next(err);
  }
}

export async function getDeadlines(req, res, next) {
  try {
    const data = await getDeadlinesAndConflicts(req.user._id);
    return res.json({ success: true, data, message: 'Deadlines and conflicts checked.' });
  } catch (err) {
    next(err);
  }
}

export async function addDeadline(req, res, next) {
  try {
    const data = await createAcademicEvent(req.user._id, req.body);
    return res.status(201).json({ success: true, data, message: 'Event added and conflicts analyzed.' });
  } catch (err) {
    next(err);
  }
}

export async function removeDeadline(req, res, next) {
  try {
    const data = await deleteAcademicEvent(req.user._id, req.params.id);
    return res.json({ success: true, data, message: 'Event removed.' });
  } catch (err) {
    next(err);
  }
}

export async function getResources(req, res, next) {
  try {
    const resources = await listResources({ userId: req.user._id, ...req.query });
    return res.json({ success: true, data: { resources }, message: 'Campus resources loaded.' });
  } catch (err) {
    next(err);
  }
}

export async function reserveResource(req, res, next) {
  try {
    const resource = await bookResource({
      resourceId: req.params.id,
      user: req.user,
      purpose: req.body.purpose,
      timeSlot: req.body.timeSlot,
      startTime: req.body.startTime,
      endTime: req.body.endTime
    });
    return res.status(201).json({ success: true, data: { resource }, message: 'Resource slot reserved.' });
  } catch (err) {
    next(err);
  }
}

export async function removeResourceBooking(req, res, next) {
  try {
    const resource = await cancelResourceBooking({
      resourceId: req.params.id,
      bookingId: req.params.bookingId,
      userId: req.user._id
    });
    return res.json({ success: true, data: { resource }, message: 'Booking cancelled.' });
  } catch (err) {
    next(err);
  }
}

export async function patchResource(req, res, next) {
  try {
    const resource = await updateResourceStatus({
      resourceId: req.params.id,
      status: req.body.status,
      occupiedCount: req.body.occupiedCount,
      userId: req.user._id
    });
    return res.json({ success: true, data: { resource }, message: 'Resource updated.' });
  } catch (err) {
    next(err);
  }
}
