import bcrypt from 'bcryptjs';
import { Department } from '../models/Department.js';
import { User } from '../models/User.js';
import { Ticket } from '../models/Ticket.js';
import { Notification } from '../models/Notification.js';
import { AiAuditLog } from '../models/AiAuditLog.js';
import { PolicyUpdate } from '../models/PolicyUpdate.js';
import { AcademicEvent } from '../models/AcademicEvent.js';
import { CampusResource } from '../models/CampusResource.js';

export async function seedDatabase() {
  const deptCount = await Department.countDocuments();
  if (deptCount === 0) {
    await Department.insertMany([
      {
        name: 'Library',
        slug: 'library',
        categoryKey: 'Library',
        description: 'Book circulation, digital journals, library cards, study rooms, and research database access.',
        contactEmail: 'library@university.edu',
        location: 'Central Knowledge Hub, Ground Floor',
        officeHours: 'Mon–Sat, 8:00 AM – 10:00 PM',
        slaHours: 12,
        commonIssues: ['Library card activation', 'E-journal & VPN access', 'Overdue fine queries', 'Book reservation & renewal']
      },
      {
        name: 'Finance and Fees',
        slug: 'finance-fees',
        categoryKey: 'Finance',
        description: 'Semester tuition payments, fee receipts, refund processing, education loans, and scholarship disbursements.',
        contactEmail: 'finance@university.edu',
        location: 'Admin Block A, Room 104',
        officeHours: 'Mon–Fri, 9:30 AM – 5:00 PM',
        slaHours: 24,
        commonIssues: ['Payment gateway failure', 'Fee refund status', 'Scholarship disbursement', 'Installment & receipt requests']
      },
      {
        name: 'Hostel Administration',
        slug: 'hostel-administration',
        categoryKey: 'Hostel',
        description: 'Hostel room allotment, room transfers, mess services, maintenance requests, and warden support.',
        contactEmail: 'hostel@university.edu',
        location: 'Student Residential Complex, Office 1',
        officeHours: 'Daily, 8:00 AM – 8:00 PM',
        slaHours: 12,
        commonIssues: ['Room allocation', 'Roommate or block change', 'Plumbing/electrical repair', 'Mess card & leave pass']
      },
      {
        name: 'Examination Cell',
        slug: 'examination-cell',
        categoryKey: 'Examinations',
        description: 'Exam timetables, hall tickets, grade cards, revaluation applications, and backlog registration.',
        contactEmail: 'exams@university.edu',
        location: 'Academic Block B, 2nd Floor',
        officeHours: 'Mon–Fri, 9:30 AM – 5:30 PM',
        slaHours: 24,
        commonIssues: ['Exam timetable conflicts', 'Hall ticket download', 'Result & marksheet errors', 'Revaluation requests']
      },
      {
        name: 'Student Counselling',
        slug: 'student-counselling',
        categoryKey: 'Counselling',
        description: 'Confidential mental health support, stress management, personal guidance, and peer wellness programs.',
        contactEmail: 'wellness@university.edu',
        location: 'Wellness & Care Center, Block C (Private Wing)',
        officeHours: 'Mon–Sat, 9:00 AM – 7:00 PM (24/7 Helpline)',
        slaHours: 4,
        commonIssues: ['Confidential counselling', 'Academic stress & anxiety', 'Personal & family support', 'Peer wellness check-in']
      },
      {
        name: 'General Administration',
        slug: 'general-administration',
        categoryKey: 'Administration',
        description: 'Student ID cards, bonafide certificates, academic transcripts, campus Wi-Fi, and transport passes.',
        contactEmail: 'adminoffice@university.edu',
        location: 'Main Administrative Building, Lobby Desk',
        officeHours: 'Mon–Fri, 9:30 AM – 5:30 PM',
        slaHours: 24,
        commonIssues: ['New/lost Student ID card', 'Bonafide certificate', 'Campus portal & Wi-Fi login', 'Bus pass & general queries']
      }
    ]);
  }

  const userCount = await User.countDocuments();
  if (userCount === 0) {
    const depts = await Department.find().lean();
    const deptBySlug = Object.fromEntries(depts.map((d) => [d.slug, d._id]));
    const passwordHash = await bcrypt.hash('Password@123', 12);

    const createdUsers = await User.insertMany([
      {
        fullName: 'Aarav Sharma',
        studentId: 'STU2026001',
        email: 'aarav.sharma@university.edu',
        passwordHash,
        role: 'student',
        preferredLanguage: 'English',
        phone: '+91 98765 43210',
        hostelBlock: 'Block B - Pending'
      },
      {
        fullName: 'Priya Patel',
        studentId: 'STU2026002',
        email: 'priya.patel@university.edu',
        passwordHash,
        role: 'student',
        preferredLanguage: 'Hindi',
        phone: '+91 98111 22334',
        hostelBlock: 'Block A - 204'
      },
      {
        fullName: 'Rajesh Verma',
        email: 'staff.hostel@university.edu',
        passwordHash,
        role: 'staff',
        departmentId: deptBySlug['hostel-administration'],
        preferredLanguage: 'English'
      },
      {
        fullName: 'Meera Nair',
        email: 'staff.finance@university.edu',
        passwordHash,
        role: 'staff',
        departmentId: deptBySlug['finance-fees'],
        preferredLanguage: 'English'
      },
      {
        fullName: 'Ananya Bose',
        email: 'staff.library@university.edu',
        passwordHash,
        role: 'staff',
        departmentId: deptBySlug['library'],
        preferredLanguage: 'English'
      },
      {
        fullName: 'Vikram Mehta',
        email: 'staff.exams@university.edu',
        passwordHash,
        role: 'staff',
        departmentId: deptBySlug['examination-cell'],
        preferredLanguage: 'English'
      },
      {
        fullName: 'Dr. Kavita Rao',
        email: 'staff.counselling@university.edu',
        passwordHash,
        role: 'staff',
        departmentId: deptBySlug['student-counselling'],
        preferredLanguage: 'English'
      },
      {
        fullName: 'Suresh Iyer',
        email: 'staff.admin@university.edu',
        passwordHash,
        role: 'staff',
        departmentId: deptBySlug['general-administration'],
        preferredLanguage: 'English'
      },
      {
        fullName: 'System Administrator',
        email: 'admin@university.edu',
        passwordHash,
        role: 'admin',
        preferredLanguage: 'English'
      }
    ]);

    const student = createdUsers.find((u) => u.email === 'aarav.sharma@university.edu');
    const studentTwo = createdUsers.find((u) => u.email === 'priya.patel@university.edu');
    const staffFinance = createdUsers.find((u) => u.email === 'staff.finance@university.edu');
    const staffLibrary = createdUsers.find((u) => u.email === 'staff.library@university.edu');
    const staffCounselling = createdUsers.find((u) => u.email === 'staff.counselling@university.edu');

    const now = Date.now();
    const hoursAgo = (h) => new Date(now - h * 3600 * 1000);

    const seededTickets = await Ticket.insertMany([
      {
        ticketCode: 'CC-2026-1001',
        studentId: student._id,
        departmentId: deptBySlug['finance-fees'],
        originalMessage: 'My semester fees were deducted from my bank account twice yesterday, but the student portal still says unpaid.',
        aiSummary: 'Student paid semester tuition via UPI/bank, amount debited twice while portal remains unpaid.',
        category: 'Finance',
        intent: 'Payment Failure / Refund',
        priority: 'High',
        detectedLanguage: 'English',
        aiConfidence: 0.96,
        classificationSource: 'gemini',
        status: 'IN_PROGRESS',
        isConfidential: false,
        createdAt: hoursAgo(62),
        updatedAt: hoursAgo(18),
        updates: [
          {
            actorId: student._id,
            actorName: student.fullName,
            actorRole: 'student',
            actionType: 'CREATED',
            newValue: 'OPEN',
            comment: 'Ticket created via CampusCare AI Triage and routed to Finance and Fees.',
            createdAt: hoursAgo(62)
          },
          {
            actorId: staffFinance._id,
            actorName: `${staffFinance.fullName} (Finance and Fees)`,
            actorRole: 'staff',
            actionType: 'STATUS_CHANGE',
            oldValue: 'OPEN',
            newValue: 'IN_PROGRESS',
            comment: 'Verified bank settlement reference with payment gateway. Duplicate amount reconciliation is underway.',
            createdAt: hoursAgo(18)
          }
        ]
      },
      {
        ticketCode: 'CC-2026-1002',
        studentId: student._id,
        departmentId: deptBySlug['library'],
        originalMessage: 'How do I access the IEEE digital library from my hostel room?',
        aiSummary: 'Student requested activation of remote IEEE & e-journal access with university credentials.',
        category: 'Library',
        intent: 'Digital Library & E-Journal Access',
        priority: 'Low',
        detectedLanguage: 'English',
        aiConfidence: 0.94,
        classificationSource: 'rule-fallback',
        status: 'RESOLVED',
        isConfidential: false,
        resolutionVerification: {
          status: 'AWAITING_STUDENT',
          aiQualityScore: 92,
          aiQualityAssessment: 'Staff provided concrete activation steps and portal URL.'
        },
        createdAt: hoursAgo(130),
        updatedAt: hoursAgo(90),
        updates: [
          {
            actorId: student._id,
            actorName: student.fullName,
            actorRole: 'student',
            actionType: 'CREATED',
            newValue: 'OPEN',
            comment: 'Ticket created and routed to Library.',
            createdAt: hoursAgo(130)
          },
          {
            actorId: staffLibrary._id,
            actorName: `${staffLibrary.fullName} (Library)`,
            actorRole: 'staff',
            actionType: 'STATUS_CHANGE',
            oldValue: 'OPEN',
            newValue: 'RESOLVED',
            comment: 'Remote OpenAthens account activated using your university email. Sign in via library.university.edu.',
            createdAt: hoursAgo(90)
          }
        ]
      },
      {
        ticketCode: 'CC-2026-1003',
        studentId: student._id,
        departmentId: deptBySlug['general-administration'],
        originalMessage: 'Mera student ID card abhi tak nahi mila hai, kis office mein jaana hoga?',
        aiSummary: 'First-year student has not received physical campus ID card and asked which office to visit.',
        category: 'Administration',
        intent: 'Student ID Card Issuance',
        priority: 'Medium',
        detectedLanguage: 'Hinglish',
        aiConfidence: 0.92,
        classificationSource: 'rule-fallback',
        status: 'OPEN',
        isConfidential: false,
        createdAt: hoursAgo(14),
        updatedAt: hoursAgo(14),
        updates: [
          {
            actorId: student._id,
            actorName: student.fullName,
            actorRole: 'student',
            actionType: 'CREATED',
            newValue: 'OPEN',
            comment: 'Ticket created from Hinglish prompt and routed to General Administration.',
            createdAt: hoursAgo(14)
          }
        ]
      },
      {
        ticketCode: 'CC-2026-1004',
        studentId: student._id,
        departmentId: deptBySlug['student-counselling'],
        originalMessage: 'I am feeling overwhelmed with exams and adjusting away from home. Can I speak with a counsellor privately?',
        aiSummary: 'Confidential student wellness & counselling support request (private handling enabled).',
        category: 'Counselling',
        intent: 'Confidential Counselling Appointment',
        priority: 'High',
        detectedLanguage: 'English',
        aiConfidence: 0.97,
        classificationSource: 'gemini',
        status: 'IN_PROGRESS',
        isConfidential: true,
        createdAt: hoursAgo(10),
        updatedAt: hoursAgo(6),
        updates: [
          {
            actorId: student._id,
            actorName: student.fullName,
            actorRole: 'student',
            actionType: 'CREATED',
            newValue: 'OPEN',
            comment: 'Confidential ticket routed privately to Student Counselling.',
            createdAt: hoursAgo(10)
          },
          {
            actorId: staffCounselling._id,
            actorName: `${staffCounselling.fullName} (Student Counselling)`,
            actorRole: 'staff',
            actionType: 'STATUS_CHANGE',
            oldValue: 'OPEN',
            newValue: 'IN_PROGRESS',
            comment: 'Private 1-on-1 wellness slot scheduled for today at 4:30 PM (Wellness Wing C-2).',
            createdAt: hoursAgo(6)
          }
        ]
      },
      {
        ticketCode: 'CC-2026-1005',
        studentId: studentTwo._id,
        departmentId: deptBySlug['finance-fees'],
        originalMessage: 'UPI fee payment deducted from my account 3 hours ago but receipt not generated.',
        aiSummary: 'Student reported UPI semester fee deduction without portal receipt generation.',
        category: 'Finance',
        intent: 'Payment Failure / Refund',
        priority: 'High',
        detectedLanguage: 'English',
        aiConfidence: 0.95,
        classificationSource: 'rule-fallback',
        status: 'OPEN',
        isConfidential: false,
        createdAt: hoursAgo(5),
        updatedAt: hoursAgo(5),
        updates: [
          {
            actorId: studentTwo._id,
            actorName: studentTwo.fullName,
            actorRole: 'student',
            actionType: 'CREATED',
            newValue: 'OPEN',
            comment: 'Routed to Finance and Fees.',
            createdAt: hoursAgo(5)
          }
        ]
      },
      {
        ticketCode: 'CC-2026-1006',
        studentId: studentTwo._id,
        departmentId: deptBySlug['hostel-administration'],
        originalMessage: 'Hostel Block B room 210 AC is leaking water and cooling stopped.',
        aiSummary: 'Student reported leaking AC unit and cooling failure in Hostel Block B.',
        category: 'Hostel',
        intent: 'Hostel Maintenance',
        priority: 'Medium',
        detectedLanguage: 'English',
        aiConfidence: 0.93,
        classificationSource: 'rule-fallback',
        status: 'OPEN',
        isConfidential: false,
        createdAt: hoursAgo(8),
        updatedAt: hoursAgo(8),
        updates: [
          {
            actorId: studentTwo._id,
            actorName: studentTwo.fullName,
            actorRole: 'student',
            actionType: 'CREATED',
            newValue: 'OPEN',
            comment: 'Routed to Hostel Administration.',
            createdAt: hoursAgo(8)
          }
        ]
      },
      {
        ticketCode: 'CC-2026-1007',
        studentId: student._id,
        departmentId: deptBySlug['hostel-administration'],
        originalMessage: 'Block B 2nd floor bathroom water supply pressure is very low since morning.',
        aiSummary: 'Student reported low water pressure / plumbing issue in Hostel Block B.',
        category: 'Hostel',
        intent: 'Hostel Maintenance',
        priority: 'Medium',
        detectedLanguage: 'English',
        aiConfidence: 0.91,
        classificationSource: 'rule-fallback',
        status: 'OPEN',
        isConfidential: false,
        createdAt: hoursAgo(4),
        updatedAt: hoursAgo(4),
        updates: [
          {
            actorId: student._id,
            actorName: student.fullName,
            actorRole: 'student',
            actionType: 'CREATED',
            newValue: 'OPEN',
            comment: 'Routed to Hostel Administration.',
            createdAt: hoursAgo(4)
          }
        ]
      },
      {
        ticketCode: 'CC-2026-1008',
        studentId: studentTwo._id,
        departmentId: deptBySlug['finance-fees'],
        originalMessage: 'Scholarship portal shows payment pending even though bank transfer succeeded.',
        aiSummary: 'Student facing fee payment gateway reconciliation delay on portal.',
        category: 'Finance',
        intent: 'Payment Failure / Refund',
        priority: 'High',
        detectedLanguage: 'English',
        aiConfidence: 0.94,
        classificationSource: 'rule-fallback',
        status: 'OPEN',
        isConfidential: false,
        createdAt: hoursAgo(2),
        updatedAt: hoursAgo(2),
        updates: [
          {
            actorId: studentTwo._id,
            actorName: studentTwo.fullName,
            actorRole: 'student',
            actionType: 'CREATED',
            newValue: 'OPEN',
            comment: 'Routed to Finance and Fees.',
            createdAt: hoursAgo(2)
          }
        ]
      }
    ]);

    await Notification.insertMany([
      {
        userId: student._id,
        ticketId: seededTickets[0]._id,
        ticketCode: 'CC-2026-1001',
        title: 'Finance team updated CC-2026-1001',
        message: 'Meera Nair marked your duplicate fee payment ticket In Progress.',
        type: 'update',
        isRead: false
      },
      {
        userId: student._id,
        ticketId: seededTickets[3]._id,
        ticketCode: 'CC-2026-1004',
        title: 'Private Counselling Update',
        message: 'Dr. Kavita Rao responded privately to your wellness request CC-2026-1004.',
        type: 'confidential',
        isRead: false
      },
      {
        userId: student._id,
        ticketId: seededTickets[1]._id,
        ticketCode: 'CC-2026-1002',
        title: 'Ticket CC-2026-1002 Resolved',
        message: 'Your remote digital library access has been activated.',
        type: 'resolved',
        isRead: true
      }
    ]);

    await AiAuditLog.insertMany([
      {
        userId: student._id,
        inputText: 'My semester fees were deducted from my bank account twice yesterday, but the student portal still says unpaid.',
        providerUsed: 'gemini',
        confidence: 0.96,
        rawClassification: {
          category: 'Finance',
          department: 'Finance and Fees',
          intent: 'Payment Failure / Refund',
          priority: 'High',
          language: 'English'
        }
      },
      {
        userId: student._id,
        inputText: 'Mera student ID card abhi tak nahi mila hai, kis office mein jaana hoga?',
        providerUsed: 'rule-fallback',
        confidence: 0.92,
        rawClassification: {
          category: 'Administration',
          department: 'General Administration',
          intent: 'Student ID Card Issuance',
          priority: 'Medium',
          language: 'Hinglish'
        }
      }
    ]);
  }

  if ((await PolicyUpdate.countDocuments()) === 0) {
    await PolicyUpdate.insertMany([
      {
        title: 'Revised Semester Fee Refund & Payment Gateway Policy 2026',
        category: 'Finance & Fees',
        effectiveDate: '2026-12-15',
        oldPolicyText:
          'Students withdrawing from a course or requesting a fee refund within 10 days of payment receive an 80% refund processed via cheque within 30 working days. Duplicate gateway deductions require an in-person bank challan submission at Admin Block A.',
        newPolicyText:
          'Students requesting a fee refund within 7 days receive a 100% refund, and 8–15 days receive an 80% refund via direct bank transfer within 7 working days. Duplicate UPI/gateway deductions are automatically reconciled or refunded 100% online via CampusCare AI tickets without physical challan submission.',
        publishedBy: 'Office of Finance & Student Accounts',
        analysis: {
          summaryOfChanges: [
            'Full 100% refund window introduced for requests within 7 days (up from flat 80%).',
            'Refund processing SLA reduced from 30 working days to 7 working days via direct bank transfer.',
            'Physical bank challan requirement eliminated for duplicate UPI/gateway fee deductions.'
          ],
          affectedDepartments: ['Finance and Fees', 'General Administration'],
          impactedServices: ['Semester Fee Refunds', 'UPI Duplicate Payment Reconciliation', 'Online Fee Receipts'],
          actionRequiredByStudents: [
            'Submit duplicate UPI deductions digitally through CampusCare AI instead of visiting Admin Block A.',
            'Ensure bank account details are updated in your Student Profile for direct transfers.'
          ],
          riskLevel: 'Medium',
          providerUsed: 'gemini'
        }
      },
      {
        title: 'Updated Hostel Curfew, Digital Gate-Pass & Attendance Condonation Rules',
        category: 'Hostel & Academics',
        effectiveDate: '2026-12-20',
        oldPolicyText:
          'Hostel residents must submit paper leave slips to the Block Warden 24 hours before overnight leave. Medical attendance condonation up to 5% requires Examination Cell physical stamp.',
        newPolicyText:
          'Hostel overnight leave and late-entry passes must be requested digitally at least 6 hours in advance with parent SMS verification. Medical attendance condonation up to 10% can now be submitted digitally with a Campus Clinic certificate through Examination Cell tickets.',
        publishedBy: 'Dean of Student Affairs & Examination Cell',
        analysis: {
          summaryOfChanges: [
            'Paper hostel leave slips replaced with digital gate-pass requests (minimum 6h notice, down from 24h).',
            'Medical attendance condonation limit raised from 5% to 10% with Campus Clinic verification.',
            'Physical Examination Cell stamp replaced by digital ticket workflow.'
          ],
          affectedDepartments: ['Hostel Administration', 'Examination Cell', 'General Administration'],
          impactedServices: ['Hostel Gate Pass & Leave', 'Exam Attendance Condonation', 'Medical Verification'],
          actionRequiredByStudents: [
            'Verify parent mobile number in Hostel records for digital gate-pass OTPs.',
            'Upload Campus Clinic certificates directly when raising an Examination Cell condonation ticket.'
          ],
          riskLevel: 'Low',
          providerUsed: 'rule-fallback'
        }
      }
    ]);
  }

  if ((await AcademicEvent.countDocuments()) === 0) {
    const baseDay = new Date();
    baseDay.setDate(baseDay.getDate() + 3);
    const makeDt = (dayOffset, hour, min = 0) => {
      const d = new Date(baseDay);
      d.setDate(d.getDate() + dayOffset);
      d.setHours(hour, min, 0, 0);
      return d;
    };

    await AcademicEvent.insertMany([
      {
        title: 'CS301 Data Structures End-Sem Exam',
        eventType: 'EXAM',
        courseCode: 'CS301',
        startTime: makeDt(0, 9, 30),
        endTime: makeDt(0, 12, 30),
        location: 'Exam Hall A-1',
        isCampusWide: true
      },
      {
        title: 'AI Lab Project Final Submission & Viva',
        eventType: 'ASSIGNMENT',
        courseCode: 'CS305',
        startTime: makeDt(0, 11, 30),
        endTime: makeDt(0, 13, 30),
        location: 'AI & Robotics Lab (Block B)',
        isCampusWide: true
      },
      {
        title: 'MA204 Probability & Statistics Exam',
        eventType: 'EXAM',
        courseCode: 'MA204',
        startTime: makeDt(1, 10, 0),
        endTime: makeDt(1, 13, 0),
        location: 'Exam Hall B-3',
        isCampusWide: true
      },
      {
        title: 'Database Systems Practical Viva',
        eventType: 'EXAM',
        courseCode: 'CS308',
        startTime: makeDt(1, 14, 0),
        endTime: makeDt(1, 16, 0),
        location: 'Cloud Computing Lab',
        isCampusWide: true
      },
      {
        title: 'Semester Tuition Late-Fee Waiver Deadline',
        eventType: 'FEE_DEADLINE',
        courseCode: 'FINANCE',
        startTime: makeDt(2, 17, 0),
        endTime: makeDt(2, 18, 0),
        location: 'Finance Portal',
        isCampusWide: true
      },
      {
        title: 'ServiceNow Co-Innovation Demo Day',
        eventType: 'EVENT',
        courseCode: 'INNOVATION',
        startTime: makeDt(4, 10, 0),
        endTime: makeDt(4, 16, 0),
        location: 'Main Auditorium Seminar Hall',
        isCampusWide: true
      }
    ]);
  }

  if ((await CampusResource.countDocuments()) === 0) {
    await CampusResource.insertMany([
      {
        name: 'Central Knowledge Library — Quiet Reading Hall',
        type: 'LIBRARY',
        building: 'Central Knowledge Hub',
        floor: '1st Floor',
        capacity: 180,
        occupiedCount: 112,
        status: 'AVAILABLE',
        openHours: '8:00 AM – 11:00 PM',
        amenities: ['High-Speed Wi-Fi', 'Power Outlets', 'Silent Zone', 'AC'],
        nextAvailableSlot: '68 seats open now'
      },
      {
        name: 'Collaborative Study Pods (Pods 1–8)',
        type: 'STUDY_POD',
        building: 'Central Knowledge Hub',
        floor: '2nd Floor',
        capacity: 32,
        occupiedCount: 28,
        status: 'BUSY',
        openHours: '8:00 AM – 10:00 PM',
        amenities: ['Whiteboard', 'HDMI Display', 'Soundproof', 'Group Seating'],
        nextAvailableSlot: '1 pod open • Next full slot at 3:00 PM'
      },
      {
        name: 'AI & Robotics Innovation Lab',
        type: 'LAB',
        building: 'Academic Block B',
        floor: '3rd Floor, Room 304',
        capacity: 45,
        occupiedCount: 22,
        status: 'AVAILABLE',
        openHours: '9:00 AM – 8:00 PM',
        amenities: ['GPU Workstations', '3D Printers', 'IoT Kits', 'High-Speed LAN'],
        nextAvailableSlot: '23 workstations available'
      },
      {
        name: 'Cloud Computing & Cybersecurity Lab',
        type: 'LAB',
        building: 'Academic Block B',
        floor: '2nd Floor, Room 210',
        capacity: 50,
        occupiedCount: 50,
        status: 'FULL',
        openHours: '9:00 AM – 7:00 PM',
        amenities: ['Dual Monitors', 'Linux/Cloud VMs', 'Projector'],
        nextAvailableSlot: 'Next open session at 4:30 PM'
      },
      {
        name: 'Main Auditorium Seminar Hall',
        type: 'SEMINAR_HALL',
        building: 'Convention & Admin Center',
        floor: 'Ground Floor',
        capacity: 300,
        occupiedCount: 0,
        status: 'AVAILABLE',
        openHours: '8:30 AM – 9:00 PM',
        amenities: ['4K Projection', 'Dolby Audio', 'Livestream Rig', 'Stage'],
        nextAvailableSlot: 'Open for student club & department booking'
      },
      {
        name: 'Block C Seminar Room 102',
        type: 'SEMINAR_HALL',
        building: 'Academic Block C',
        floor: '1st Floor',
        capacity: 80,
        occupiedCount: 40,
        status: 'BUSY',
        openHours: '9:00 AM – 6:00 PM',
        amenities: ['Smart Board', 'Video Conferencing', 'AC'],
        nextAvailableSlot: 'Free after 2:30 PM'
      },
      {
        name: 'Digital Media & Maker Studio',
        type: 'LAB',
        building: 'Student Activity Center',
        floor: '1st Floor',
        capacity: 20,
        occupiedCount: 0,
        status: 'MAINTENANCE',
        openHours: '10:00 AM – 6:00 PM',
        amenities: ['Audio Booth', 'Editing Suites', 'Camera Gear'],
        nextAvailableSlot: 'Scheduled calibration until tomorrow 10:00 AM'
      },
      {
        name: 'Indoor Badminton & Fitness Complex',
        type: 'SPORTS_FACILITY',
        building: 'Campus Sports Arena',
        floor: 'Ground Floor',
        capacity: 40,
        occupiedCount: 16,
        status: 'AVAILABLE',
        openHours: '6:00 AM – 9:30 PM',
        amenities: ['4 Wooden Courts', 'Lockers', 'Drinking Water'],
        nextAvailableSlot: '2 courts available now'
      }
    ]);
  }
}
