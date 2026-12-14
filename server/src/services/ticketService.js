import mongoose from 'mongoose';
import { Ticket } from '../models/Ticket.js';
import { Department } from '../models/Department.js';
import { User } from '../models/User.js';
import { Notification } from '../models/Notification.js';
import { ChatMessage } from '../models/ChatMessage.js';
import { AiAuditLog } from '../models/AiAuditLog.js';

async function generateTicketCode() {
  const year = new Date().getFullYear();
  const count = await Ticket.countDocuments();
  let seq = 1001 + count;
  while (await Ticket.exists({ ticketCode: `CC-${year}-${seq}` })) {
    seq += 1;
  }
  return `CC-${year}-${seq}`;
}

export function formatTicketForViewer(ticketDoc, viewer) {
  const doc = ticketDoc.toObject ? ticketDoc.toObject() : ticketDoc;
  const isMasked = Boolean(doc.isConfidential) && viewer.role === 'admin';

  const student = doc.studentId && typeof doc.studentId === 'object' ? doc.studentId : null;
  const dept = doc.departmentId && typeof doc.departmentId === 'object' ? doc.departmentId : null;

  return {
    id: doc._id.toString(),
    ticketCode: doc.ticketCode,
    studentId: student ? student._id.toString() : doc.studentId?.toString(),
    studentName: isMasked ? 'Confidential Student' : student?.fullName || 'Student',
    studentCode: isMasked ? 'REDACTED' : student?.studentId || '',
    studentEmail: isMasked ? 'Protected' : student?.email || '',
    departmentId: dept ? dept._id.toString() : doc.departmentId?.toString(),
    departmentName: dept?.name || 'University Department',
    originalMessage: isMasked
      ? '[Private & Discreet Counselling Content Restricted]'
      : doc.originalMessage,
    aiSummary: isMasked
      ? 'Confidential Student Counselling request (message body restricted to certified Counselling staff).'
      : doc.aiSummary,
    category: doc.category,
    intent: doc.intent,
    priority: doc.priority,
    detectedLanguage: doc.detectedLanguage,
    aiConfidence: doc.aiConfidence,
    classificationSource: doc.classificationSource,
    status: doc.status,
    isConfidential: Boolean(doc.isConfidential),
    resolutionVerification: doc.resolutionVerification || { status: 'NONE' },
    updates: isMasked
      ? []
      : (doc.updates || []).map((u) => ({
          id: u._id?.toString(),
          actorId: u.actorId?.toString(),
          actorName: u.actorName,
          actorRole: u.actorRole,
          actionType: u.actionType,
          oldValue: u.oldValue,
          newValue: u.newValue,
          comment: u.comment,
          createdAt: u.createdAt
        })),
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt
  };
}

export async function createTicket({ user, payload }) {
  const dept = await Department.findOne({
    name: { $regex: new RegExp(`^${payload.departmentName.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }
  });

  if (!dept) {
    const err = new Error('Selected department does not exist.');
    err.status = 400;
    throw err;
  }

  const isConfidential = Boolean(payload.isConfidential) || dept.slug === 'student-counselling';
  const ticketCode = await generateTicketCode();

  const created = await Ticket.create({
    ticketCode,
    studentId: user._id,
    departmentId: dept._id,
    originalMessage: payload.originalMessage.trim(),
    aiSummary: payload.summary.trim(),
    category: payload.category || dept.categoryKey,
    intent: payload.intent || 'General Support Request',
    priority: ['Low', 'Medium', 'High', 'Urgent'].includes(payload.priority) ? payload.priority : 'Medium',
    detectedLanguage: payload.detectedLanguage || 'English',
    aiConfidence: Number(payload.aiConfidence) || 0.9,
    classificationSource: ['gemini', 'rule-fallback', 'manual'].includes(payload.classificationSource)
      ? payload.classificationSource
      : 'rule-fallback',
    status: 'OPEN',
    isConfidential,
    updates: [
      {
        actorId: user._id,
        actorName: user.fullName,
        actorRole: user.role,
        actionType: 'CREATED',
        newValue: 'OPEN',
        comment: isConfidential
          ? 'Confidential support ticket routed privately to Student Counselling.'
          : `Ticket created via CampusCare AI and routed to ${dept.name}.`
      }
    ]
  });

  if (payload.chatMessageId && mongoose.isValidObjectId(payload.chatMessageId)) {
    await ChatMessage.findOneAndUpdate(
      { _id: payload.chatMessageId, userId: user._id },
      { linkedTicketCode: ticketCode }
    );
  }

  await Notification.create({
    userId: user._id,
    ticketId: created._id,
    ticketCode,
    title: isConfidential ? `Confidential Ticket ${ticketCode} Created` : `Ticket ${ticketCode} Routed`,
    message: isConfidential
      ? 'Your discreet request has been privately routed to Student Counselling.'
      : `Assigned to ${dept.name} (${created.priority} priority).`,
    type: isConfidential ? 'confidential' : 'info'
  });

  const deptStaff = await User.find({ role: 'staff', departmentId: dept._id }).select('_id').lean();
  if (deptStaff.length > 0) {
    await Notification.insertMany(
      deptStaff.map((s) => ({
        userId: s._id,
        ticketId: created._id,
        ticketCode,
        title: `New ${created.priority} Ticket: ${ticketCode}`,
        message: isConfidential ? 'New confidential counselling request awaiting private review.' : created.aiSummary,
        type: 'new_ticket'
      }))
    );
  }

  const populated = await Ticket.findById(created._id)
    .populate('studentId', 'fullName studentId email')
    .populate('departmentId', 'name slug');

  return formatTicketForViewer(populated, user);
}

export async function listTickets({ viewer, filters = {} }) {
  const query = {};

  if (viewer.role === 'student') {
    query.studentId = viewer._id;
  } else if (viewer.role === 'staff') {
    query.departmentId = viewer.departmentId;
  }

  if (filters.status && filters.status !== 'All') {
    query.status = filters.status;
  }
  if (filters.priority && filters.priority !== 'All') {
    query.priority = filters.priority;
  }
  if (filters.departmentId && filters.departmentId !== 'All' && mongoose.isValidObjectId(filters.departmentId)) {
    query.departmentId = new mongoose.Types.ObjectId(filters.departmentId);
  }
  if (filters.search && filters.search.trim()) {
    const regex = new RegExp(filters.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [{ ticketCode: regex }, { aiSummary: regex }, { intent: regex }, { category: regex }];
  }

  const limit = Math.min(200, Math.max(1, Number(filters.limit) || 100));
  const page = Math.max(1, Number(filters.page) || 1);
  const skip = (page - 1) * limit;

  const docs = await Ticket.find(query)
    .populate('studentId', 'fullName studentId email')
    .populate('departmentId', 'name slug')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  return docs.map((d) => formatTicketForViewer(d, viewer));
}

export async function getTicketStats(viewer) {
  const matchStage = {};
  if (viewer.role === 'student') {
    matchStage.studentId = viewer._id;
  } else if (viewer.role === 'staff') {
    matchStage.departmentId = viewer.departmentId;
  }

  const [agg] = await Ticket.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        open: { $sum: { $cond: [{ $eq: ['$status', 'OPEN'] }, 1, 0] } },
        inProgress: { $sum: { $cond: [{ $eq: ['$status', 'IN_PROGRESS'] }, 1, 0] } },
        resolved: { $sum: { $cond: [{ $eq: ['$status', 'RESOLVED'] }, 1, 0] } },
        escalated: { $sum: { $cond: [{ $eq: ['$status', 'ESCALATED'] }, 1, 0] } },
        avgConfidence: { $avg: '$aiConfidence' }
      }
    }
  ]);

  const byDepartment = await Ticket.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: '$departmentId',
        total: { $sum: 1 },
        resolved: { $sum: { $cond: [{ $eq: ['$status', 'RESOLVED'] }, 1, 0] } },
        active: { $sum: { $cond: [{ $ne: ['$status', 'RESOLVED'] }, 1, 0] } }
      }
    },
    {
      $lookup: {
        from: 'departments',
        localField: '_id',
        foreignField: '_id',
        as: 'dept'
      }
    },
    { $unwind: '$dept' },
    {
      $project: {
        id: '$dept._id',
        name: '$dept.name',
        slaHours: '$dept.slaHours',
        total: 1,
        resolved: 1,
        active: 1
      }
    },
    { $sort: { total: -1 } }
  ]);

  return {
    total: agg?.total || 0,
    open: agg?.open || 0,
    inProgress: agg?.inProgress || 0,
    resolved: agg?.resolved || 0,
    escalated: agg?.escalated || 0,
    avgConfidence: agg?.avgConfidence ? Number((agg.avgConfidence * 100).toFixed(1)) : 0,
    byDepartment
  };
}

export async function getTicketById({ idOrCode, viewer }) {
  const isCode = typeof idOrCode === 'string' && idOrCode.toUpperCase().startsWith('CC-');
  const query = isCode
    ? { ticketCode: idOrCode.toUpperCase() }
    : mongoose.isValidObjectId(idOrCode)
      ? { _id: idOrCode }
      : null;

  if (!query) {
    const err = new Error('Invalid ticket identifier.');
    err.status = 400;
    throw err;
  }

  const doc = await Ticket.findOne(query)
    .populate('studentId', 'fullName studentId email')
    .populate('departmentId', 'name slug');

  if (!doc) {
    const err = new Error('Ticket not found.');
    err.status = 404;
    throw err;
  }

  if (viewer.role === 'student' && doc.studentId._id.toString() !== viewer._id.toString()) {
    const err = new Error('You can only view your own tickets.');
    err.status = 403;
    throw err;
  }
  if (viewer.role === 'staff' && doc.departmentId._id.toString() !== viewer.departmentId?.toString()) {
    const err = new Error('This ticket belongs to another department.');
    err.status = 403;
    throw err;
  }

  return formatTicketForViewer(doc, viewer);
}

function evaluateResolutionQuality(doc, note) {
  const staffUpdates = (doc.updates || []).filter((u) => u.actorRole === 'staff' || u.actorRole === 'admin');
  const combinedText = `${note || ''} ${staffUpdates.map((u) => u.comment).join(' ')}`.trim();
  const wordCount = combinedText.split(/\s+/).filter(Boolean).length;
  const hasActionableCue =
    /(activated|refunded|scheduled|visited|portal|reference|ticket|approved|updated|verified|completed|room|office|hours|link|email)/i.test(
      combinedText
    );

  let score = 55;
  if (wordCount >= 8) score += 18;
  if (wordCount >= 18) score += 10;
  if (hasActionableCue) score += 12;
  if (staffUpdates.length >= 1) score += 3;
  score = Math.min(98, Math.max(40, score));

  const assessment =
    score >= 80
      ? 'Detailed resolution note with clear verification steps provided. Awaiting student confirmation.'
      : 'Resolution marked with brief details. Student confirmation requested to ensure issue is truly fixed.';

  return { score, assessment };
}

export async function updateTicketStatus({ ticketId, viewer, status, priority, note }) {
  const doc = await Ticket.findById(ticketId);
  if (!doc) {
    const err = new Error('Ticket not found.');
    err.status = 404;
    throw err;
  }
  if (viewer.role === 'staff' && doc.departmentId.toString() !== viewer.departmentId?.toString()) {
    const err = new Error('You can only update tickets in your assigned department.');
    err.status = 403;
    throw err;
  }

  const oldStatus = doc.status;
  if (status && ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'ESCALATED'].includes(status)) {
    doc.status = status;
  }
  if (priority && ['Low', 'Medium', 'High', 'Urgent'].includes(priority)) {
    doc.priority = priority;
  }

  if (doc.status === 'RESOLVED') {
    const quality = evaluateResolutionQuality(doc, note);
    doc.resolutionVerification = {
      status: 'AWAITING_STUDENT',
      studentConfirmed: null,
      rating: null,
      studentFeedback: '',
      aiQualityScore: quality.score,
      aiQualityAssessment: quality.assessment,
      verifiedAt: null
    };
  } else if (oldStatus === 'RESOLVED' && doc.status !== 'RESOLVED') {
    doc.resolutionVerification = {
      ...(doc.resolutionVerification || {}),
      status: 'NONE'
    };
  }

  if (doc.status !== oldStatus || (note && note.trim())) {
    doc.updates.push({
      actorId: viewer._id,
      actorName: viewer.departmentName ? `${viewer.fullName} (${viewer.departmentName})` : viewer.fullName,
      actorRole: viewer.role,
      actionType: 'STATUS_CHANGE',
      oldValue: oldStatus,
      newValue: doc.status,
      comment: (note || '').trim() || `Status updated from ${oldStatus} to ${doc.status}.`
    });
  }

  await doc.save();

  if (doc.status !== oldStatus) {
    await Notification.create({
      userId: doc.studentId,
      ticketId: doc._id,
      ticketCode: doc.ticketCode,
      title:
        doc.status === 'RESOLVED'
          ? `Please verify resolution for ${doc.ticketCode}`
          : `Update on ${doc.ticketCode}`,
      message:
        doc.status === 'RESOLVED'
          ? 'Staff marked your ticket Resolved. Please confirm whether your problem was actually fixed.'
          : `Your ticket status is now ${doc.status.replace('_', ' ')}.`,
      type: doc.status === 'RESOLVED' ? 'resolved' : 'update'
    });
  }

  return getTicketById({ idOrCode: doc._id.toString(), viewer });
}

export async function verifyTicketResolution({ ticketId, viewer, resolved, rating, feedback }) {
  const doc = await Ticket.findById(ticketId);
  if (!doc) {
    const err = new Error('Ticket not found.');
    err.status = 404;
    throw err;
  }
  if (viewer.role === 'student' && doc.studentId.toString() !== viewer._id.toString()) {
    const err = new Error('You can only verify your own tickets.');
    err.status = 403;
    throw err;
  }

  const confirmed = Boolean(resolved);
  const cleanFeedback = (feedback || '').trim();
  const safeRating = rating ? Math.max(1, Math.min(5, Number(rating))) : confirmed ? 5 : 2;

  if (confirmed) {
    doc.status = 'RESOLVED';
    doc.resolutionVerification = {
      ...(doc.resolutionVerification || {}),
      status: 'VERIFIED_RESOLVED',
      studentConfirmed: true,
      rating: safeRating,
      studentFeedback: cleanFeedback || 'Student confirmed the issue was completely resolved.',
      verifiedAt: new Date()
    };
    doc.updates.push({
      actorId: viewer._id,
      actorName: viewer.fullName,
      actorRole: viewer.role,
      actionType: 'VERIFIED',
      oldValue: 'AWAITING_STUDENT',
      newValue: 'VERIFIED_RESOLVED',
      comment: `Resolution Quality Verified (${safeRating}/5): ${cleanFeedback || 'Confirmed resolved by student.'}`
    });
  } else {
    doc.status = 'IN_PROGRESS';
    doc.resolutionVerification = {
      ...(doc.resolutionVerification || {}),
      status: 'REOPENED_UNRESOLVED',
      studentConfirmed: false,
      rating: safeRating,
      studentFeedback: cleanFeedback || 'Student reported the issue is still unresolved.',
      verifiedAt: new Date()
    };
    doc.updates.push({
      actorId: viewer._id,
      actorName: viewer.fullName,
      actorRole: viewer.role,
      actionType: 'REOPENED',
      oldValue: 'RESOLVED',
      newValue: 'IN_PROGRESS',
      comment: `Ticket reopened by Resolution Verifier: ${cleanFeedback || 'Issue was not actually fixed.'}`
    });

    const staffList = await User.find({ role: 'staff', departmentId: doc.departmentId }).select('_id').lean();
    if (staffList.length > 0) {
      await Notification.insertMany(
        staffList.map((s) => ({
          userId: s._id,
          ticketId: doc._id,
          ticketCode: doc.ticketCode,
          title: `Ticket ${doc.ticketCode} Reopened (Unresolved)`,
          message: doc.isConfidential
            ? 'Student reported counselling follow-up is still needed.'
            : `Student feedback: "${cleanFeedback || 'Issue still persists'}"`,
          type: 'update'
        }))
      );
    }
  }

  await doc.save();
  return getTicketById({ idOrCode: doc._id.toString(), viewer });
}

export async function rerouteTicket({ ticketId, viewer, departmentName, reason }) {
  const doc = await Ticket.findById(ticketId).populate('departmentId', 'name');
  if (!doc) {
    const err = new Error('Ticket not found.');
    err.status = 404;
    throw err;
  }
  if (viewer.role === 'staff' && doc.departmentId._id.toString() !== viewer.departmentId?.toString()) {
    const err = new Error('You can only reroute tickets currently in your department.');
    err.status = 403;
    throw err;
  }

  const targetDept = await Department.findOne({
    name: { $regex: new RegExp(`^${departmentName.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }
  });
  if (!targetDept) {
    const err = new Error('Target department not found.');
    err.status = 400;
    throw err;
  }

  const oldDeptName = doc.departmentId.name;
  doc.departmentId = targetDept._id;
  if (targetDept.slug === 'student-counselling') {
    doc.isConfidential = true;
  }

  doc.updates.push({
    actorId: viewer._id,
    actorName: viewer.fullName,
    actorRole: viewer.role,
    actionType: 'REROUTED',
    oldValue: oldDeptName,
    newValue: targetDept.name,
    comment: (reason || '').trim() || `Ticket reassigned from ${oldDeptName} to ${targetDept.name}.`
  });

  await doc.save();

  await Notification.create({
    userId: doc.studentId,
    ticketId: doc._id,
    ticketCode: doc.ticketCode,
    title: `Ticket ${doc.ticketCode} Rerouted`,
    message: `Your request was reassigned to ${targetDept.name}.`,
    type: 'update'
  });

  const populated = await Ticket.findById(doc._id)
    .populate('studentId', 'fullName studentId email')
    .populate('departmentId', 'name slug');
  return formatTicketForViewer(populated, viewer);
}

export async function addTicketComment({ ticketId, viewer, message }) {
  const doc = await Ticket.findById(ticketId);
  if (!doc) {
    const err = new Error('Ticket not found.');
    err.status = 404;
    throw err;
  }
  if (viewer.role === 'student' && doc.studentId.toString() !== viewer._id.toString()) {
    const err = new Error('Unauthorized.');
    err.status = 403;
    throw err;
  }
  if (viewer.role === 'staff' && doc.departmentId.toString() !== viewer.departmentId?.toString()) {
    const err = new Error('Unauthorized.');
    err.status = 403;
    throw err;
  }
  if (viewer.role === 'admin' && doc.isConfidential) {
    const err = new Error('Confidential counselling conversations are restricted to the student and counsellor.');
    err.status = 403;
    throw err;
  }

  const actorName = viewer.departmentName ? `${viewer.fullName} (${viewer.departmentName})` : viewer.fullName;
  doc.updates.push({
    actorId: viewer._id,
    actorName,
    actorRole: viewer.role,
    actionType: 'COMMENT',
    comment: message.trim()
  });

  await doc.save();

  if (viewer.role !== 'student') {
    await Notification.create({
      userId: doc.studentId,
      ticketId: doc._id,
      ticketCode: doc.ticketCode,
      title: `New reply on ${doc.ticketCode}`,
      message: `${actorName}: "${message.trim().slice(0, 80)}${message.trim().length > 80 ? '...' : ''}"`,
      type: 'update'
    });
  } else {
    const staffList = await User.find({ role: 'staff', departmentId: doc.departmentId }).select('_id').lean();
    if (staffList.length > 0) {
      await Notification.insertMany(
        staffList.map((s) => ({
          userId: s._id,
          ticketId: doc._id,
          ticketCode: doc.ticketCode,
          title: `Student replied on ${doc.ticketCode}`,
          message: doc.isConfidential ? 'New confidential reply from student.' : message.trim().slice(0, 80),
          type: 'update'
        }))
      );
    }
  }

  return getTicketById({ idOrCode: doc._id.toString(), viewer });
}

export async function getAdminAnalytics() {
  const stats = await getTicketStats({ role: 'admin' });
  const byLanguage = await Ticket.aggregate([
    { $group: { _id: '$detectedLanguage', count: { $sum: 1 } } },
    { $project: { language: '$_id', count: 1, _id: 0 } },
    { $sort: { count: -1 } }
  ]);
  const recentAuditLogs = await AiAuditLog.find()
    .populate('userId', 'fullName email role')
    .sort({ createdAt: -1 })
    .limit(12)
    .lean();

  const users = await User.find()
    .populate('departmentId', 'name')
    .sort({ role: 1, createdAt: 1 })
    .lean();

  const [qualityAgg] = await Ticket.aggregate([
    {
      $group: {
        _id: null,
        verifiedCount: {
          $sum: { $cond: [{ $eq: ['$resolutionVerification.status', 'VERIFIED_RESOLVED'] }, 1, 0] }
        },
        reopenedCount: {
          $sum: { $cond: [{ $eq: ['$resolutionVerification.status', 'REOPENED_UNRESOLVED'] }, 1, 0] }
        },
        awaitingCount: {
          $sum: { $cond: [{ $eq: ['$resolutionVerification.status', 'AWAITING_STUDENT'] }, 1, 0] }
        },
        avgQualityScore: { $avg: '$resolutionVerification.aiQualityScore' },
        avgRating: { $avg: '$resolutionVerification.rating' }
      }
    }
  ]);

  return {
    stats,
    byLanguage,
    resolutionQuality: {
      verifiedCount: qualityAgg?.verifiedCount || 0,
      reopenedCount: qualityAgg?.reopenedCount || 0,
      awaitingCount: qualityAgg?.awaitingCount || 0,
      avgQualityScore: qualityAgg?.avgQualityScore ? Math.round(qualityAgg.avgQualityScore) : 90,
      avgRating: qualityAgg?.avgRating ? Number(qualityAgg.avgRating.toFixed(1)) : 4.8
    },
    recentAuditLogs: recentAuditLogs.map((l) => ({
      id: l._id.toString(),
      userName: l.userId?.fullName || 'Anonymous',
      inputText: l.rawClassification?.isSensitive ? '[Confidential Input Redacted]' : l.inputText,
      providerUsed: l.providerUsed,
      confidence: l.confidence,
      department: l.rawClassification?.department || 'Clarification Needed',
      language: l.rawClassification?.language || 'English',
      createdAt: l.createdAt
    })),
    users: users.map((u) => ({
      id: u._id.toString(),
      fullName: u.fullName,
      studentId: u.studentId,
      email: u.email,
      role: u.role,
      departmentName: u.departmentId?.name || null,
      preferredLanguage: u.preferredLanguage,
      createdAt: u.createdAt
    }))
  };
}
