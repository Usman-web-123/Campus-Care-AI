import { GoogleGenAI } from '@google/genai';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { Ticket } from '../models/Ticket.js';
import { PolicyUpdate } from '../models/PolicyUpdate.js';
import { AcademicEvent } from '../models/AcademicEvent.js';
import { CampusResource } from '../models/CampusResource.js';
import { Notification } from '../models/Notification.js';

let aiClient = null;
function getGeminiClient() {
  if (!env.geminiApiKey) return null;
  if (!aiClient) {
    aiClient = new GoogleGenAI({ apiKey: env.geminiApiKey });
  }
  return aiClient;
}

/* =========================================================
 * 1. CAMPUS PULSE – PROBLEM DETECTION
 * ========================================================= */
function buildPulseRecommendation(intent, departmentName, activeCount) {
  const lower = `${intent} ${departmentName}`.toLowerCase();
  if (lower.includes('payment') || lower.includes('refund') || lower.includes('fee')) {
    return 'Verify UPI/bank settlement webhook logs with Finance gateway and publish a temporary payment status banner to prevent duplicate student retries.';
  }
  if (lower.includes('maintenance') || lower.includes('hostel') || lower.includes('ac') || lower.includes('water')) {
    return 'Dispatch preventive facility inspection to Hostel Block B and schedule batch plumbing/HVAC servicing before evening peak hours.';
  }
  if (lower.includes('id card') || lower.includes('wifi') || lower.includes('portal')) {
    return 'Automate batch credential/ID issuance notifications and host an express lobby helpdesk counter for first-year students.';
  }
  if (lower.includes('exam') || lower.includes('hall ticket') || lower.includes('timetable')) {
    return 'Audit Examination Cell datesheet overlaps and send bulk hall-ticket download instructions to affected cohorts.';
  }
  return `Assign dedicated staff triage to clear ${activeCount} active ${intent} tickets and publish a campus-wide FAQ notice.`;
}

export async function getCampusPulse() {
  const nonConfidentialTickets = await Ticket.find({ isConfidential: false })
    .populate('departmentId', 'name')
    .sort({ createdAt: -1 })
    .lean();

  const totalAnalyzed = nonConfidentialTickets.length;
  const clusterMap = new Map();

  for (const t of nonConfidentialTickets) {
    const deptName = t.departmentId?.name || 'General Administration';
    const key = `${deptName}::${t.intent}`;
    if (!clusterMap.has(key)) {
      clusterMap.set(key, {
        id: key,
        departmentName: deptName,
        category: t.category,
        intent: t.intent,
        totalCount: 0,
        activeCount: 0,
        resolvedCount: 0,
        highUrgencyCount: 0,
        latestAt: t.createdAt,
        samples: []
      });
    }
    const c = clusterMap.get(key);
    c.totalCount += 1;
    if (t.status === 'RESOLVED') c.resolvedCount += 1;
    else c.activeCount += 1;
    if (t.priority === 'High' || t.priority === 'Urgent') c.highUrgencyCount += 1;
    if (new Date(t.createdAt) > new Date(c.latestAt)) c.latestAt = t.createdAt;
    if (c.samples.length < 3) {
      c.samples.push({
        ticketCode: t.ticketCode,
        summary: t.aiSummary,
        status: t.status,
        priority: t.priority,
        createdAt: t.createdAt
      });
    }
  }

  const hotspots = [...clusterMap.values()]
    .map((c) => {
      let severity = 'WATCH';
      if (c.totalCount >= 3 && c.activeCount >= 2) severity = 'CRITICAL';
      else if (c.totalCount >= 2 || c.highUrgencyCount >= 2) severity = 'WARNING';

      const sharePercent = totalAnalyzed > 0 ? Math.round((c.totalCount / totalAnalyzed) * 100) : 0;
      return {
        ...c,
        severity,
        sharePercent,
        recommendedAction: buildPulseRecommendation(c.intent, c.departmentName, c.activeCount)
      };
    })
    .sort((a, b) => b.totalCount - a.totalCount || b.activeCount - a.activeCount);

  const criticalCount = hotspots.filter((h) => h.severity === 'CRITICAL').length;
  const warningCount = hotspots.filter((h) => h.severity === 'WARNING').length;

  return {
    summary: {
      totalTicketsScanned: totalAnalyzed,
      detectedClusters: hotspots.length,
      criticalAlerts: criticalCount,
      warningAlerts: warningCount,
      campusHealthStatus: criticalCount > 0 ? 'Attention Needed' : warningCount > 0 ? 'Monitor Closely' : 'Healthy'
    },
    hotspots
  };
}

/* =========================================================
 * 2. SMART ELIGIBILITY CHECKER
 * ========================================================= */
export const ELIGIBILITY_SERVICES = [
  {
    key: 'scholarship',
    title: 'Merit-cum-Means Scholarship',
    department: 'Finance and Fees',
    officialRuleRef: 'University Financial Aid Statute §4.2 (2026)',
    description: 'Annual tuition waiver (25%–50%) for high-performing students with demonstrated financial need.',
    requiredDocuments: ['Latest Semester Grade Card', 'Family Income Certificate', 'Attendance Record'],
    fields: [
      { name: 'cgpa', label: 'Current CGPA (0–10)', type: 'number', step: '0.1', defaultValue: 8.4 },
      { name: 'familyIncomeLpa', label: 'Annual Family Income (in Lakhs ₹)', type: 'number', step: '0.5', defaultValue: 5.5 },
      { name: 'attendancePct', label: 'Current Attendance (%)', type: 'number', step: '1', defaultValue: 82 },
      { name: 'hasBacklogs', label: 'Any active academic backlogs or disciplinary holds?', type: 'boolean', defaultValue: false }
    ]
  },
  {
    key: 'fee-refund',
    title: 'Semester Fee Refund / Duplicate Debit',
    department: 'Finance and Fees',
    officialRuleRef: 'Revised Fee Refund Policy §2.1 (2026)',
    description: 'Check whether your withdrawal or duplicate gateway debit qualifies for 100% or 80% refund.',
    requiredDocuments: ['Payment Transaction / UTR Receipt', 'Bank Account Passbook Front Page'],
    fields: [
      { name: 'isDuplicateDebit', label: 'Was money deducted due to duplicate/failed gateway debit?', type: 'boolean', defaultValue: false },
      { name: 'daysSincePayment', label: 'Days elapsed since fee payment', type: 'number', step: '1', defaultValue: 5 },
      { name: 'tuitionPaid', label: 'Total amount paid (₹)', type: 'number', step: '500', defaultValue: 45000 }
    ]
  },
  {
    key: 'hostel-change',
    title: 'Hostel Room / Block Change',
    department: 'Hostel Administration',
    officialRuleRef: 'Hostel Residential Handbook §7.4',
    description: 'Verify eligibility to transfer hostel rooms or blocks mid-semester or before next term.',
    requiredDocuments: ['Student ID Card', 'No-Dues Clearance (if changing block)', 'Medical Note (if medical priority)'],
    fields: [
      { name: 'semestersCompleted', label: 'Semesters completed in current hostel', type: 'number', step: '1', defaultValue: 1 },
      { name: 'pendingHostelDues', label: 'Any pending hostel/mess dues?', type: 'boolean', defaultValue: false },
      { name: 'hasMedicalOrSafetyReason', label: 'Medical, accessibility, or verified safety reason?', type: 'boolean', defaultValue: false }
    ]
  },
  {
    key: 'exam-reval',
    title: 'Exam Paper Revaluation & Condonation',
    department: 'Examination Cell',
    officialRuleRef: 'Examination Ordinance §11.3',
    description: 'Check eligibility for answer-script revaluation or medical attendance condonation before exams.',
    requiredDocuments: ['Provisional Marksheet / Result Copy', 'Campus Clinic Medical Certificate (if condonation)'],
    fields: [
      { name: 'daysSinceResult', label: 'Days since result publication', type: 'number', step: '1', defaultValue: 4 },
      { name: 'attendancePct', label: 'Course Attendance (%)', type: 'number', step: '1', defaultValue: 78 },
      { name: 'hasMedicalProof', label: 'Verified Campus Clinic medical certificate (if attendance 65%–74%)?', type: 'boolean', defaultValue: false }
    ]
  }
];

export function getEligibilityRules() {
  return ELIGIBILITY_SERVICES;
}

export function evaluateEligibility({ serviceKey, answers = {} }) {
  const service = ELIGIBILITY_SERVICES.find((s) => s.key === serviceKey);
  if (!service) {
    const err = new Error('Unknown eligibility service selected.');
    err.status = 400;
    throw err;
  }

  const checks = [];
  let eligible = false;
  let statusLabel = 'Not Eligible';
  let recommendation = '';
  let prefilledSummary = '';

  if (serviceKey === 'scholarship') {
    const cgpa = Number(answers.cgpa ?? 0);
    const income = Number(answers.familyIncomeLpa ?? 0);
    const attendance = Number(answers.attendancePct ?? 0);
    const backlogs = Boolean(answers.hasBacklogs);

    checks.push({ label: 'Minimum CGPA >= 8.0', passed: cgpa >= 8.0, detail: `Your CGPA: ${cgpa}` });
    checks.push({ label: 'Annual Family Income <= ₹8.0 Lakhs', passed: income <= 8.0, detail: `Reported: ₹${income} LPA` });
    checks.push({ label: 'Minimum Attendance >= 75%', passed: attendance >= 75, detail: `Attendance: ${attendance}%` });
    checks.push({ label: 'No Active Backlogs / Disciplinary Holds', passed: !backlogs, detail: backlogs ? 'Hold present' : 'Clear record' });

    const passedCount = checks.filter((c) => c.passed).length;
    eligible = passedCount === checks.length;
    statusLabel = eligible ? 'Eligible (Merit-cum-Means Waiver)' : passedCount >= 3 ? 'Partially Eligible / Appealable' : 'Not Eligible';
    recommendation = eligible
      ? 'You meet all 4 official criteria for a 25%–50% tuition waiver. Raise a Finance & Fees ticket with your income certificate and grade card.'
      : 'You currently fall short on one or more official criteria. Review the failed checks above or contact Finance and Fees for special hardship concessions.';
    prefilledSummary = `Scholarship eligibility verified (CGPA ${cgpa}, Income ₹${income} LPA, Attendance ${attendance}%). Requesting official Merit-cum-Means scholarship application review.`;
  } else if (serviceKey === 'fee-refund') {
    const isDuplicate = Boolean(answers.isDuplicateDebit);
    const days = Number(answers.daysSincePayment ?? 0);
    const paid = Number(answers.tuitionPaid ?? 0);

    if (isDuplicate) {
      checks.push({ label: 'Duplicate / Failed Gateway Deduction', passed: true, detail: '100% refundable regardless of days elapsed' });
      checks.push({ label: 'Online Reconciliation Supported', passed: true, detail: 'Direct bank transfer within 7 working days' });
      eligible = true;
      statusLabel = 'Eligible for 100% Duplicate Refund';
      recommendation = `Duplicate gateway debits qualify for an automatic 100% refund (₹${paid.toLocaleString()}). Submit your UTR/transaction reference via Finance and Fees.`;
    } else {
      checks.push({ label: 'Request Within 15-Day Refund Window', passed: days <= 15, detail: `${days} days since payment` });
      checks.push({ label: '7-Day Full Refund Tier (100% vs 80%)', passed: days <= 7, detail: days <= 7 ? 'Qualifies for 100% refund' : days <= 15 ? 'Qualifies for 80% refund' : 'Outside 15-day window' });
      eligible = days <= 15;
      const refundPct = days <= 7 ? 100 : days <= 15 ? 80 : 0;
      const refundAmt = Math.round((paid * refundPct) / 100);
      statusLabel = refundPct === 100 ? 'Eligible for 100% Refund' : refundPct === 80 ? 'Eligible for 80% Refund' : 'Outside Standard Window';
      recommendation = eligible
        ? `Based on ${days} days elapsed, you qualify for a ${refundPct}% refund (approx. ₹${refundAmt.toLocaleString()}) within 7 working days.`
        : 'More than 15 days have passed since payment. Only duplicate gateway debits or Dean-approved withdrawals can be refunded.';
    }
    prefilledSummary = `Fee refund eligibility check completed (${statusLabel}). Requesting refund processing for ₹${paid}.`;
  } else if (serviceKey === 'hostel-change') {
    const sems = Number(answers.semestersCompleted ?? 0);
    const dues = Boolean(answers.pendingHostelDues);
    const medical = Boolean(answers.hasMedicalOrSafetyReason);

    checks.push({ label: 'Completed >= 1 Semester OR Medical/Safety Priority', passed: sems >= 1 || medical, detail: medical ? 'Medical/Safety priority' : `${sems} semester(s) completed` });
    checks.push({ label: 'Zero Pending Hostel / Mess Dues', passed: !dues, detail: dues ? 'Dues pending' : 'No dues pending' });

    eligible = (sems >= 1 || medical) && !dues;
    statusLabel = eligible ? 'Eligible for Room / Block Transfer' : 'Action Required Before Transfer';
    recommendation = eligible
      ? 'You are eligible to apply for a hostel room/block change. Raise a Hostel Administration ticket to select available rooms.'
      : dues
        ? 'Please clear pending hostel/mess dues before submitting a room transfer request.'
        : 'First-semester residents normally remain in their allotted block unless a verified medical or safety reason applies.';
    prefilledSummary = `Hostel transfer eligibility verified (${sems} semesters, medical priority: ${medical}). Requesting room/block transfer.`;
  } else if (serviceKey === 'exam-reval') {
    const days = Number(answers.daysSinceResult ?? 0);
    const att = Number(answers.attendancePct ?? 0);
    const med = Boolean(answers.hasMedicalProof);

    checks.push({ label: 'Within 10 Days of Result Publication', passed: days <= 10, detail: `${days} days elapsed` });
    checks.push({
      label: 'Attendance >= 75% (or >= 65% with Medical Certificate)',
      passed: att >= 75 || (att >= 65 && med),
      detail: `${att}% attendance${med ? ' (with medical proof)' : ''}`
    });

    eligible = days <= 10 && (att >= 75 || (att >= 65 && med));
    statusLabel = eligible ? 'Eligible for Revaluation / Exam Appearance' : 'Not Eligible Under Standard Rules';
    recommendation = eligible
      ? 'You qualify under Examination Ordinance §11.3. Submit your Examination Cell ticket with your provisional marksheet.'
      : 'Ensure your request is within 10 days of results and attendance meets the 75% (or 65% medical condonation) threshold.';
    prefilledSummary = `Examination revaluation/condonation check (${statusLabel}, ${att}% attendance). Requesting Examination Cell processing.`;
  }

  return {
    serviceKey: service.key,
    serviceTitle: service.title,
    department: service.department,
    officialRuleRef: service.officialRuleRef,
    eligible,
    statusLabel,
    checks,
    requiredDocuments: service.requiredDocuments,
    recommendation,
    prefilledSummary
  };
}

/* =========================================================
 * 3. POLICY CHANGE IMPACT ANALYZER
 * ========================================================= */
function fallbackAnalyzePolicy(oldText, newText) {
  const combined = `${oldText} ${newText}`.toLowerCase();
  const affectedDepartments = [];
  const impactedServices = [];

  if (/(fee|refund|tuition|scholarship|payment|fine|upi|bank)/i.test(combined)) {
    affectedDepartments.push('Finance and Fees');
    impactedServices.push('Fee Refunds & Receipts', 'Scholarship Disbursements');
  }
  if (/(hostel|room|warden|curfew|mess|gate pass|leave)/i.test(combined)) {
    affectedDepartments.push('Hostel Administration');
    impactedServices.push('Hostel Gate Pass & Room Allocation');
  }
  if (/(exam|attendance|condonation|marksheet|revaluation|hall ticket|grade)/i.test(combined)) {
    affectedDepartments.push('Examination Cell');
    impactedServices.push('Exam Eligibility & Revaluation');
  }
  if (/(library|book|journal|fine|reading room)/i.test(combined)) {
    affectedDepartments.push('Library');
    impactedServices.push('Library Borrowing & Fines');
  }
  if (/(counselling|mental|wellness|harassment|ragging)/i.test(combined)) {
    affectedDepartments.push('Student Counselling');
    impactedServices.push('Confidential Student Wellness');
  }
  if (/(id card|certificate|bonafide|portal|wifi|transcript|clinic|medical)/i.test(combined)) {
    affectedDepartments.push('General Administration');
    impactedServices.push('Campus Certificates & Portal Services');
  }

  if (affectedDepartments.length === 0) {
    affectedDepartments.push('General Administration');
    impactedServices.push('General Student Procedures');
  }

  const oldSentences = oldText.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
  const newSentences = newText.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
  const addedOrUpdated = newSentences.filter((s) => !oldSentences.includes(s)).slice(0, 4);

  const summaryOfChanges =
    addedOrUpdated.length > 0
      ? addedOrUpdated.map((s) => `Updated clause: ${s}`)
      : ['Policy language revised; review updated timelines and submission procedures.'];

  const actionRequiredByStudents = [
    `Review updated procedures for ${impactedServices.slice(0, 2).join(' and ')}.`,
    `Submit any related requests digitally via ${affectedDepartments[0]} in CampusCare AI.`
  ];

  const riskLevel = affectedDepartments.length >= 3 || /(mandatory|deadline|penalty|fine|100%|prohibited)/i.test(newText) ? 'High' : 'Medium';

  return {
    summaryOfChanges,
    affectedDepartments: [...new Set(affectedDepartments)],
    impactedServices: [...new Set(impactedServices)],
    actionRequiredByStudents,
    riskLevel,
    providerUsed: 'rule-fallback'
  };
}

export async function listPolicyUpdates() {
  return PolicyUpdate.find().sort({ createdAt: -1 }).lean();
}

export async function analyzePolicyImpact({ title, category, effectiveDate, oldPolicyText, newPolicyText, publishedBy }) {
  let analysis = null;
  const client = getGeminiClient();

  if (client) {
    const prompt = `Compare these two university policy versions and return ONLY valid JSON:
{
  "summaryOfChanges": ["bullet 1", "bullet 2"],
  "affectedDepartments": ["Finance and Fees"],
  "impactedServices": ["Service 1", "Service 2"],
  "actionRequiredByStudents": ["Action 1", "Action 2"],
  "riskLevel": "Low|Medium|High"
}
Allowed department names: "Library", "Finance and Fees", "Hostel Administration", "Examination Cell", "Student Counselling", "General Administration".
Previous Policy: "${oldPolicyText}"
Updated Policy: "${newPolicyText}"`;

    const models = [...new Set([env.geminiModel, 'gemini-3.5-flash-lite', 'gemini-3-flash'])];
    for (const m of models) {
      try {
        const res = await client.models.generateContent({
          model: m,
          contents: prompt,
          config: { temperature: 0.2, responseMimeType: 'application/json' }
        });
        if (res?.text) {
          const parsed = JSON.parse(res.text);
          if (Array.isArray(parsed.summaryOfChanges) && Array.isArray(parsed.affectedDepartments)) {
            analysis = {
              summaryOfChanges: parsed.summaryOfChanges,
              affectedDepartments: parsed.affectedDepartments,
              impactedServices: parsed.impactedServices || [],
              actionRequiredByStudents: parsed.actionRequiredByStudents || [],
              riskLevel: ['Low', 'Medium', 'High'].includes(parsed.riskLevel) ? parsed.riskLevel : 'Medium',
              providerUsed: 'gemini'
            };
            break;
          }
        }
      } catch {
        // try next model or fallback
      }
    }
  }

  if (!analysis) {
    analysis = fallbackAnalyzePolicy(oldPolicyText, newPolicyText);
  }

  const saved = await PolicyUpdate.create({
    title: title.trim(),
    category: category || 'University Policy',
    effectiveDate: effectiveDate || new Date().toISOString().slice(0, 10),
    oldPolicyText: oldPolicyText.trim(),
    newPolicyText: newPolicyText.trim(),
    publishedBy: publishedBy || 'University Administration',
    analysis
  });

  return saved.toObject();
}

/* =========================================================
 * 4. DEADLINE CONFLICT DETECTOR
 * ========================================================= */
export async function getDeadlinesAndConflicts(userId) {
  const events = await AcademicEvent.find({
    $or: [{ isCampusWide: true }, { userId }]
  })
    .sort({ startTime: 1 })
    .lean();

  const conflicts = [];
  for (let i = 0; i < events.length; i += 1) {
    for (let j = i + 1; j < events.length; j += 1) {
      const a = events[i];
      const b = events[j];
      const aStart = new Date(a.startTime).getTime();
      const aEnd = new Date(a.endTime).getTime();
      const bStart = new Date(b.startTime).getTime();
      const bEnd = new Date(b.endTime).getTime();

      if (aStart < bEnd && bStart < aEnd) {
        const overlapMins = Math.round((Math.min(aEnd, bEnd) - Math.max(aStart, bStart)) / 60000);
        conflicts.push({
          id: `${a._id}-${b._id}`,
          severity: 'CRITICAL',
          type: 'DIRECT_OVERLAP',
          message: `"${a.title}" overlaps directly with "${b.title}" for ${overlapMins} minutes.`,
          recommendation: 'Raise an Examination Cell reschedule/accommodation request immediately.',
          events: [
            { id: a._id.toString(), title: a.title, eventType: a.eventType, courseCode: a.courseCode, startTime: a.startTime, endTime: a.endTime },
            { id: b._id.toString(), title: b.title, eventType: b.eventType, courseCode: b.courseCode, startTime: b.startTime, endTime: b.endTime }
          ]
        });
      } else {
        const sameDay = new Date(aStart).toDateString() === new Date(bStart).toDateString();
        const gapMins = Math.round((bStart - aEnd) / 60000);
        if (sameDay && gapMins >= 0 && gapMins < 180) {
          conflicts.push({
            id: `${a._id}-${b._id}`,
            severity: 'WARNING',
            type: 'TIGHT_TURNAROUND',
            message: `Only ${gapMins} minutes between "${a.title}" and "${b.title}" on the same day.`,
            recommendation: 'Plan preparation early or notify faculty if travel/lab setup time is needed.',
            events: [
              { id: a._id.toString(), title: a.title, eventType: a.eventType, courseCode: a.courseCode, startTime: a.startTime, endTime: a.endTime },
              { id: b._id.toString(), title: b.title, eventType: b.eventType, courseCode: b.courseCode, startTime: b.startTime, endTime: b.endTime }
            ]
          });
        }
      }
    }
  }

  return {
    events: events.map((e) => ({
      id: e._id.toString(),
      title: e.title,
      eventType: e.eventType,
      courseCode: e.courseCode,
      startTime: e.startTime,
      endTime: e.endTime,
      location: e.location,
      isCampusWide: e.isCampusWide,
      isOwner: e.userId ? e.userId.toString() === userId.toString() : false
    })),
    conflicts
  };
}

export async function createAcademicEvent(userId, payload) {
  const start = new Date(payload.startTime);
  const end = new Date(payload.endTime);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
    const err = new Error('End time must be valid and after start time.');
    err.status = 400;
    throw err;
  }

  await AcademicEvent.create({
    userId,
    title: payload.title.trim(),
    eventType: payload.eventType,
    courseCode: (payload.courseCode || 'PERSONAL').trim().toUpperCase(),
    startTime: start,
    endTime: end,
    location: (payload.location || 'Campus').trim(),
    isCampusWide: false
  });

  return getDeadlinesAndConflicts(userId);
}

export async function deleteAcademicEvent(userId, eventId) {
  if (!mongoose.isValidObjectId(eventId)) {
    const err = new Error('Invalid event ID.');
    err.status = 400;
    throw err;
  }
  await AcademicEvent.deleteOne({ _id: eventId, userId });
  return getDeadlinesAndConflicts(userId);
}

/* =========================================================
 * 5. CAMPUS RESOURCE INTELLIGENCE
 * ========================================================= */
function formatResource(r, currentUserId) {
  const availableSeats = Math.max(0, r.capacity - r.occupiedCount);
  const occupancyPct = r.capacity > 0 ? Math.min(100, Math.round((r.occupiedCount / r.capacity) * 100)) : 0;
  const userBookings = (r.bookings || [])
    .filter((b) => b.userId?.toString() === currentUserId?.toString())
    .map((b) => ({
      id: b._id?.toString(),
      purpose: b.purpose,
      timeSlot: b.timeSlot,
      startTime: b.startTime,
      endTime: b.endTime
    }));

  return {
    id: r._id.toString(),
    name: r.name,
    type: r.type,
    building: r.building,
    floor: r.floor,
    capacity: r.capacity,
    occupiedCount: r.occupiedCount,
    availableSeats,
    occupancyPct,
    status: r.status,
    openHours: r.openHours,
    amenities: r.amenities || [],
    nextAvailableSlot: r.nextAvailableSlot,
    userBooked: userBookings.length > 0,
    userBookings,
    recentBookingsCount: (r.bookings || []).length
  };
}

export async function listResources({ userId, type, status, search }) {
  const query = {};
  if (type && type !== 'ALL') query.type = type;
  if (status && status !== 'ALL') query.status = status;
  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [{ name: regex }, { building: regex }, { amenities: regex }];
  }

  const rows = await CampusResource.find(query).sort({ type: 1, name: 1 }).lean();
  return rows.map((r) => formatResource(r, userId));
}

function formatSlotLabel(start, end) {
  const datePart = start.toLocaleDateString([], { month: 'short', day: 'numeric' });
  const sTime = start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const eTime = end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return `${datePart} • ${sTime} – ${eTime}`;
}

export async function bookResource({ resourceId, user, purpose, timeSlot, startTime, endTime }) {
  const resource = await CampusResource.findById(resourceId);
  if (!resource) {
    const err = new Error('Campus resource not found.');
    err.status = 404;
    throw err;
  }
  if (resource.status === 'MAINTENANCE') {
    const err = new Error('This resource is currently under scheduled maintenance.');
    err.status = 400;
    throw err;
  }
  if (resource.occupiedCount >= resource.capacity || resource.status === 'FULL') {
    const err = new Error('This resource is currently at full capacity.');
    err.status = 400;
    throw err;
  }

  const now = new Date();
  const start = startTime ? new Date(startTime) : new Date(now.getTime());
  const end = endTime ? new Date(endTime) : new Date(start.getTime() + 60 * 60 * 1000);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
    const err = new Error('Please choose a valid time slot where end time is after start time.');
    err.status = 400;
    throw err;
  }

  // Check if this user already has ANY coinciding booking across all campus resources
  const allResourcesWithUserBookings = await CampusResource.find({
    'bookings.userId': user._id
  }).lean();

  for (const resDoc of allResourcesWithUserBookings) {
    for (const b of resDoc.bookings || []) {
      if (b.userId?.toString() !== user._id.toString()) continue;
      const bStart = b.startTime ? new Date(b.startTime).getTime() : null;
      const bEnd = b.endTime ? new Date(b.endTime).getTime() : null;
      const overlapsByTime =
        bStart !== null && bEnd !== null && start.getTime() < bEnd && bStart < end.getTime();
      const overlapsByText = !bStart && timeSlot && b.timeSlot === timeSlot.trim();

      if (overlapsByTime || overlapsByText) {
        const err = new Error(
          `Slot conflict: "${resDoc.name}" (${b.timeSlot}) coincides with your selected time slot. Please choose a non-overlapping slot.`
        );
        err.status = 409;
        throw err;
      }
    }
  }

  // For exclusive single-room Seminar Halls, also prevent any two users from booking coinciding slots
  if (resource.type === 'SEMINAR_HALL') {
    for (const b of resource.bookings || []) {
      const bStart = b.startTime ? new Date(b.startTime).getTime() : null;
      const bEnd = b.endTime ? new Date(b.endTime).getTime() : null;
      if (bStart !== null && bEnd !== null && start.getTime() < bEnd && bStart < end.getTime()) {
        const err = new Error(
          `Slot conflict: "${resource.name}" is already booked for ${b.timeSlot}. Please pick another time.`
        );
        err.status = 409;
        throw err;
      }
    }
  }

  const slotLabel = (timeSlot || '').trim() || formatSlotLabel(start, end);

  resource.bookings.push({
    userId: user._id,
    userName: user.fullName,
    purpose: (purpose || 'Academic Study / Project Work').trim(),
    timeSlot: slotLabel,
    startTime: start,
    endTime: end,
    remindersSent: []
  });
  resource.occupiedCount = Math.min(resource.capacity, resource.occupiedCount + 1);
  const ratio = resource.occupiedCount / resource.capacity;
  resource.status = ratio >= 1 ? 'FULL' : ratio >= 0.75 ? 'BUSY' : 'AVAILABLE';
  resource.nextAvailableSlot =
    resource.capacity - resource.occupiedCount > 0
      ? `${resource.capacity - resource.occupiedCount} seats/slots open now`
      : 'Currently full';

  await resource.save();

  // Raise immediate booking confirmation notification
  await Notification.create({
    userId: user._id,
    title: `Slot Booked: ${resource.name}`,
    message: `Your reservation (${slotLabel}) at ${resource.building} is confirmed. Reminders will arrive 30 min, 15 min, and 5 min before start.`,
    type: 'info'
  });

  // Also trigger any imminent reminder if booked within 30 minutes of start
  await processUpcomingBookingReminders(user._id);

  return formatResource(resource.toObject(), user._id);
}

const REMINDER_THRESHOLDS = [30, 15, 5];

export async function processUpcomingBookingReminders(filterUserId = null, nowOverride = null) {
  const nowMs = nowOverride ? new Date(nowOverride).getTime() : Date.now();
  const windowEnd = new Date(nowMs + 30.5 * 60 * 1000);
  const nowDate = new Date(nowMs);

  const query = {
    'bookings.startTime': { $gt: nowDate, $lte: windowEnd }
  };
  if (filterUserId) {
    query['bookings.userId'] = filterUserId;
  }

  const resources = await CampusResource.find(query);
  const notificationsToCreate = [];

  for (const resDoc of resources) {
    let modified = false;
    for (const b of resDoc.bookings || []) {
      if (filterUserId && b.userId?.toString() !== filterUserId.toString()) continue;
      if (!b.startTime) continue;

      const minsUntilStart = (new Date(b.startTime).getTime() - nowMs) / 60000;
      if (minsUntilStart <= 0 || minsUntilStart > 30.5) continue;

      const sent = b.remindersSent || [];
      const crossed = REMINDER_THRESHOLDS.filter((t) => minsUntilStart <= t + 0.5 && !sent.includes(t));
      if (crossed.length === 0) continue;

      const activeThreshold = Math.min(...crossed);
      b.remindersSent = [...new Set([...sent, ...crossed])];
      modified = true;

      notificationsToCreate.push({
        userId: b.userId,
        title: `${activeThreshold}-Min Reminder: ${resDoc.name}`,
        message: `Your booked slot (${b.timeSlot}) at ${resDoc.building} begins in ${Math.max(1, Math.round(minsUntilStart))} min.`,
        type: 'update'
      });
    }

    if (modified) {
      await resDoc.save();
    }
  }

  if (notificationsToCreate.length > 0) {
    await Notification.insertMany(notificationsToCreate);
  }
  return notificationsToCreate.length;
}

export async function cancelResourceBooking({ resourceId, bookingId, userId }) {
  const resource = await CampusResource.findById(resourceId);
  if (!resource) {
    const err = new Error('Campus resource not found.');
    err.status = 404;
    throw err;
  }

  const idx = resource.bookings.findIndex(
    (b) => b._id.toString() === bookingId && b.userId.toString() === userId.toString()
  );
  if (idx === -1) {
    const err = new Error('Booking not found.');
    err.status = 404;
    throw err;
  }

  resource.bookings.splice(idx, 1);
  resource.occupiedCount = Math.max(0, resource.occupiedCount - 1);
  if (resource.status !== 'MAINTENANCE') {
    const ratio = resource.occupiedCount / resource.capacity;
    resource.status = ratio >= 1 ? 'FULL' : ratio >= 0.75 ? 'BUSY' : 'AVAILABLE';
    const open = Math.max(0, resource.capacity - resource.occupiedCount);
    resource.nextAvailableSlot = open > 0 ? `${open} seats/slots open now` : 'Currently full';
  }

  await resource.save();
  return formatResource(resource.toObject(), userId);
}

export async function updateResourceStatus({ resourceId, status, occupiedCount, userId }) {
  const resource = await CampusResource.findById(resourceId);
  if (!resource) {
    const err = new Error('Campus resource not found.');
    err.status = 404;
    throw err;
  }
  if (occupiedCount !== undefined) {
    resource.occupiedCount = Math.max(0, Math.min(resource.capacity, Number(occupiedCount)));
  }
  if (status && ['AVAILABLE', 'BUSY', 'FULL', 'MAINTENANCE'].includes(status)) {
    resource.status = status;
  }
  if (resource.status === 'MAINTENANCE') {
    resource.nextAvailableSlot = 'Under maintenance';
  } else {
    const open = Math.max(0, resource.capacity - resource.occupiedCount);
    resource.nextAvailableSlot = open > 0 ? `${open} seats/slots open now` : 'Currently full';
  }
  await resource.save();
  return formatResource(resource.toObject(), userId);
}
