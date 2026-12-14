export const CANONICAL_DEPARTMENTS = [
  {
    department: 'Hostel Administration',
    category: 'Hostel',
    categoryLabel: 'Hostel Accommodation',
    defaultIntent: 'Room Allocation & Residential Support',
    defaultPriority: 'Medium',
    isSensitive: false,
    keywords: [
      'hostel', 'hostal', 'room', 'rooms', 'allot', 'allotted', 'allotment', 'allocat',
      'roommate', 'warden', 'mess', 'canteen', 'dining', 'breakfast', 'lunch', 'dinner',
      'food', 'tiffin', 'dorm', 'dormitory', 'accommodation', 'residence', 'kamra', 'kamre',
      'bed', 'mattress', 'plumb', 'bathroom', 'washroom', 'toilet', 'laundry', 'curfew',
      'gate pass', 'outing', 'visitor', 'ac', 'air conditioner', 'cooler', 'fan', 'geyser',
      'heater', 'water', 'paani', 'electricity', 'bijli', 'power cut', 'repair', 'maintenance',
      'leak', 'cleaning', 'clean', 'pest', 'khana',
      'होस्टल', 'कमरा', 'अलॉटमेंट', 'वार्डन', 'मेस', 'आवंटन'
    ],
    intentRules: [
      { match: ['allot', 'allocat', 'new room', 'assign', 'नहीं हुआ', 'आवंटन', 'अलॉट'], intent: 'Room Allocation' },
      { match: ['change', 'swap', 'transfer', 'roommate', 'shift'], intent: 'Room Transfer / Roommate Issue' },
      { match: ['mess', 'food', 'dining', 'breakfast', 'lunch', 'dinner', 'canteen', 'tiffin', 'khana'], intent: 'Mess & Dining Query' },
      { match: ['broken', 'leak', 'fan', 'light', 'water', 'repair', 'clean', 'ac', 'cooler', 'geyser', 'plumb', 'electricity', 'maintenance', 'paani', 'bijli'], intent: 'Hostel Maintenance' },
      { match: ['curfew', 'gate pass', 'outing', 'visitor'], intent: 'Hostel Gate Pass & Rules' }
    ]
  },
  {
    department: 'Finance and Fees',
    category: 'Finance',
    categoryLabel: 'Finance & Fees',
    defaultIntent: 'Fee Payment & Financial Query',
    defaultPriority: 'High',
    isSensitive: false,
    keywords: [
      'fee', 'fees', 'payment', 'pay', 'paying', 'paid', 'refund', 'receipt', 'challan',
      'tuition', 'scholarship', 'stipend', 'loan', 'bank', 'upi', 'transaction', 'deducted',
      'debited', 'failed', 'installment', 'fine', 'penalty', 'dues', 'account', 'bill',
      'invoice', 'concession', 'waiver', 'money', 'paisa', 'paise', 'shulk', 'jama',
      'फीस', 'शुल्क', 'भुगतान', 'रिफंड', 'रसीद', 'छात्रवृत्ति', 'पैसे'
    ],
    intentRules: [
      { match: ['refund', 'double', 'twice', 'deducted', 'debited', 'failed', 'stuck', 'transaction', 'रिफंड'], intent: 'Payment Failure / Refund' },
      { match: ['scholarship', 'grant', 'waiver', 'concession', 'stipend', 'छात्रवृत्ति'], intent: 'Scholarship & Financial Aid' },
      { match: ['receipt', 'invoice', 'challan', 'statement', 'रसीद'], intent: 'Fee Receipt & Invoice' },
      { match: ['installment', 'extension', 'deadline', 'late', 'cannot pay', 'pay', 'tuition', 'fee'], intent: 'Semester Fee Payment' }
    ]
  },
  {
    department: 'Library',
    category: 'Library',
    categoryLabel: 'Library Services',
    defaultIntent: 'Library Access & Circulation',
    defaultPriority: 'Low',
    isSensitive: false,
    keywords: [
      'library', 'libary', 'librar', 'book', 'books', 'textbook', 'journal', 'ebook',
      'e-journal', 'ieee', 'springer', 'elsevier', 'openathens', 'borrow', 'issue',
      'issued', 'return', 'renew', 'overdue', 'reading room', 'study hall', 'study room',
      'reference', 'thesis', 'research paper', 'kitab', 'kitabe', 'pustak', 'pustakalaya',
      'पुस्तकालय', 'किताब', 'किताबें', 'लाइब्रेरी', 'जर्नल'
    ],
    intentRules: [
      { match: ['digital', 'online', 'ieee', 'springer', 'elsevier', 'vpn', 'openathens', 'journal', 'ebook', 'remote'], intent: 'Digital Library & E-Journal Access' },
      { match: ['card', 'membership', 'activate', 'access', 'enter'], intent: 'Library Access & Card Activation' },
      { match: ['book', 'textbook', 'issue', 'borrow', 'return', 'renew', 'overdue', 'fine', 'reserve', 'किताब'], intent: 'Book Circulation & Renewal' }
    ]
  },
  {
    department: 'Examination Cell',
    category: 'Examinations',
    categoryLabel: 'Examinations & Results',
    defaultIntent: 'Examination & Academic Records',
    defaultPriority: 'High',
    isSensitive: false,
    keywords: [
      'exam', 'exams', 'examination', 'midterm', 'endsem', 'timetable', 'schedule',
      'datesheet', 'hall ticket', 'admit card', 'result', 'results', 'marks', 'grade',
      'grades', 'cgpa', 'sgpa', 'marksheet', 'revaluation', 'recheck', 'rechecking',
      'backlog', 'supplementary', 'arrear', 'practical', 'viva', 'convocation', 'degree',
      'paper', 'pariksha',
      'परीक्षा', 'परिणाम', 'रिजल्ट', 'टाइमटेबल', 'एडमिट कार्ड', 'अंक'
    ],
    intentRules: [
      { match: ['timetable', 'schedule', 'datesheet', 'clash', 'conflict', 'टाइमटेबल'], intent: 'Examination Timetable' },
      { match: ['hall ticket', 'admit card', 'seat', 'center', 'एडमिट कार्ड'], intent: 'Hall Ticket / Admit Card' },
      { match: ['revaluation', 'recheck', 're-evaluation', 'scrutiny'], intent: 'Paper Revaluation' },
      { match: ['result', 'marks', 'grade', 'marksheet', 'cgpa', 'sgpa', 'परिणाम', 'रिजल्ट'], intent: 'Results & Marksheet Query' },
      { match: ['backlog', 'supplementary', 'arrear'], intent: 'Backlog & Supplementary Exam' }
    ]
  },
  {
    department: 'Student Counselling',
    category: 'Counselling',
    categoryLabel: 'Student Counselling & Wellness',
    defaultIntent: 'Confidential Personal Counselling',
    defaultPriority: 'High',
    isSensitive: true,
    keywords: [
      'counselling', 'counseling', 'counsellor', 'counselor', 'counsel', 'mental',
      'stress', 'stressed', 'anxiety', 'anxious', 'depressed', 'depression', 'lonely',
      'loneliness', 'homesick', 'burnout', 'overwhelmed', 'panic', 'sad', 'scared',
      'afraid', 'emotional', 'personal problem', 'family issue', 'ragging', 'harass',
      'harassment', 'bully', 'bullying', 'unsafe', 'abuse', 'suicide', 'self harm',
      'talk to someone', 'therapy', 'wellness',
      'pareshan', 'tanav', 'tension', 'akela', 'ghabrahat', 'madad chahiye',
      'काउंसलिंग', 'तनाव', 'चिंता', 'परेशान', 'मानसिक', 'अकेला'
    ],
    intentRules: [
      { match: ['harass', 'ragging', 'bully', 'unsafe', 'abuse'], intent: 'Urgent Safety & Confidential Support' },
      { match: ['stress', 'anxiety', 'anxious', 'depressed', 'lonely', 'homesick', 'burnout', 'panic', 'overwhelmed', 'tanav', 'तनाव'], intent: 'Emotional & Mental Wellness Support' },
      { match: ['counsell', 'counsel', 'talk', 'personal', 'therapy', 'wellness', 'काउंसलिंग'], intent: 'Confidential Counselling Appointment' }
    ]
  },
  {
    department: 'General Administration',
    category: 'Administration',
    categoryLabel: 'General Administration',
    defaultIntent: 'Campus Administrative Request',
    defaultPriority: 'Medium',
    isSensitive: false,
    keywords: [
      'id card', 'identity card', 'smart card', 'bonafide', 'certificate', 'transcript',
      'noc', 'migration', 'transfer certificate', 'tc', 'bus', 'shuttle', 'transport',
      'parking', 'wifi', 'wi-fi', 'internet', 'network', 'portal', 'login', 'password',
      'username', 'email', 'lms', 'attendance', 'registration', 'enroll', 'enrollment',
      'admission', 'course', 'elective', 'classroom', 'projector', 'lab', 'medical',
      'clinic', 'doctor', 'health', 'lost', 'found', 'sports', 'gym', 'document',
      'verification', 'office', 'admin', 'stamp', 'signature',
      'आईडी कार्ड', 'प्रमाण पत्र', 'बोनाफाइड'
    ],
    intentRules: [
      { match: ['id card', 'identity card', 'lost id', 'smart card', 'आईडी कार्ड'], intent: 'Student ID Card Issuance' },
      { match: ['bonafide', 'certificate', 'transcript', 'noc', 'tc', 'migration', 'verification', 'प्रमाण पत्र'], intent: 'Official Certificate / Document' },
      { match: ['bus', 'transport', 'shuttle', 'parking'], intent: 'Campus Transport & Pass' },
      { match: ['wifi', 'wi-fi', 'internet', 'network', 'portal', 'login', 'password', 'username', 'email', 'lms'], intent: 'Campus IT & Portal Access' },
      { match: ['attendance', 'registration', 'enroll', 'course', 'elective', 'admission'], intent: 'Academic Registration & Attendance' },
      { match: ['medical', 'clinic', 'doctor', 'health'], intent: 'Campus Medical & Clinic Support' },
      { match: ['classroom', 'projector', 'lab', 'sports', 'gym', 'lost', 'found'], intent: 'Campus Facilities & General Support' }
    ]
  }
];

export const VALID_PRIORITIES = new Set(['Low', 'Medium', 'High', 'Urgent']);

export function detectLanguage(text, hint = 'Auto') {
  if (hint && hint !== 'Auto' && hint !== 'Auto-detect') {
    return hint;
  }
  if (/[\u0900-\u097F]/.test(text)) return 'Hindi';
  if (/[\u0B80-\u0BFF]/.test(text)) return 'Tamil';
  if (/[\u0980-\u09FF]/.test(text)) return 'Bengali';
  if (/[\u0600-\u06FF]/.test(text)) return 'Arabic';

  const hinglishWords = [
    'mujhe', 'mera', 'meri', 'mere', 'nahi', 'nahin', 'hua', 'hui', 'hai', 'hain',
    'kisse', 'kahan', 'kaise', 'karun', 'karna', 'chahiye', 'madad', 'pareshan',
    'abhi', 'tak', 'mila', 'kyun', 'kripya', 'batao', 'bataiye', 'mein', 'ko', 'ka', 'ki', 'se',
    'ho', 'raha', 'rahi', 'dena', 'lena', 'padhai', 'kamra', 'kitab', 'paisa', 'shulk'
  ];
  const lower = text.toLowerCase();
  const tokens = lower.split(/[^a-zA-Z]+/).filter(Boolean);
  const hinglishHits = tokens.filter((t) => hinglishWords.includes(t)).length;
  if (hinglishHits >= 2) return 'Hinglish';

  if (/\b(hola|ayuda|problema|necesito|gracias|universidad)\b/i.test(lower)) return 'Spanish';
  if (/\b(bonjour|aide|problème|besoin|merci|université)\b/i.test(lower)) return 'French';

  return 'English';
}

export function normalizePriority(priority, text, isSensitive) {
  const lower = text.toLowerCase();
  if (/\b(urgent|emergency|immediately|asap|today|critical|harassment|ragging|suicide|panic)\b/i.test(lower)) {
    return 'Urgent';
  }
  if (isSensitive) return 'High';
  if (VALID_PRIORITIES.has(priority)) return priority;
  return 'Medium';
}

export function buildSummary(deptConfig, intent, originalMessage, isSensitive) {
  if (isSensitive) {
    return 'Confidential student wellness & counselling support request (private handling enabled).';
  }
  const clean = originalMessage.trim().replace(/\s+/g, ' ');
  const snippet = clean.length > 90 ? `${clean.slice(0, 87)}...` : clean;
  switch (deptConfig.department) {
    case 'Hostel Administration':
      if (intent === 'Room Allocation') return 'Student needs assistance with hostel room allocation.';
      return `Student requires Hostel Administration support (${intent}): "${snippet}"`;
    case 'Finance and Fees':
      return `Student reported a fee/finance inquiry (${intent}): "${snippet}"`;
    case 'Library':
      return `Student requested Library support (${intent}): "${snippet}"`;
    case 'Examination Cell':
      return `Student raised an Examination Cell inquiry (${intent}): "${snippet}"`;
    default:
      return `Student requires General Administration support (${intent}): "${snippet}"`;
  }
}

function scoreDepartments(text) {
  const lower = text.toLowerCase();
  return CANONICAL_DEPARTMENTS.map((dept) => {
    let score = 0;
    const matched = [];
    for (const kw of dept.keywords) {
      const kwLower = kw.toLowerCase();
      if (kwLower.includes(' ')) {
        if (lower.includes(kwLower)) {
          score += 3;
          matched.push(kw);
        }
      } else if (/^[\x00-\x7F]+$/.test(kwLower)) {
        // Stem/prefix matching for >=5 char keywords so plurals/inflections match naturally
        const escaped = kwLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex =
          kwLower.length >= 5 ? new RegExp(`\\b${escaped}[a-z]*\\b`, 'i') : new RegExp(`\\b${escaped}\\b`, 'i');
        if (regex.test(lower)) {
          score += 2;
          matched.push(kw);
        }
      } else if (text.includes(kw)) {
        score += 2.5;
        matched.push(kw);
      }
    }
    return { dept, score, matched };
  }).sort((a, b) => b.score - a.score);
}

export function runFallbackClassification(message, languageHint = 'Auto', conversationContext = []) {
  const rawText = (message || '').trim();
  const lower = rawText.toLowerCase();
  const detectedLanguage = detectLanguage(rawText, languageHint);

  // Handle pure greetings gracefully
  if (/^(hi|hello|hey|namaste|hii+|good\s*(morning|afternoon|evening))[\s!?.]*$/i.test(rawText)) {
    return {
      category: 'Uncertain',
      categoryLabel: 'Ready to Assist',
      department: null,
      intent: 'Greeting',
      priority: 'Low',
      summary: 'Student greeted the AI Campus Assistant.',
      language: detectedLanguage,
      confidence: 0.5,
      needsClarification: true,
      clarificationQuestion:
        'Hello! Tell me what campus issue you are facing today (for example: hostel room or maintenance, semester fees, library access, exam timetable, ID card, or personal counselling).',
      assistantReply:
        'Hi there! I am CampusCare AI. Please describe your campus problem in English, Hindi, or Hinglish and I will connect you to the right university department.',
      isSensitive: false,
      providerUsed: 'rule-fallback'
    };
  }

  let scored = scoreDepartments(rawText);
  let effectiveText = rawText;

  // Only merge with prior student message if the assistant just asked for clarification
  const lastAiMsg = Array.isArray(conversationContext)
    ? [...conversationContext].reverse().find((m) => m.sender === 'ai')
    : null;
  const awaitingClarification = Boolean(lastAiMsg?.classification?.needsClarification);

  if (scored[0].score === 0 && awaitingClarification) {
    const prevStudentMsgs = conversationContext
      .filter((m) => m.sender === 'student' && m.message)
      .slice(-1)
      .map((m) => m.message);
    if (prevStudentMsgs.length > 0) {
      const combined = `${prevStudentMsgs.join(' ')} ${rawText}`;
      const combinedScored = scoreDepartments(combined);
      if (combinedScored[0].score > 0) {
        scored = combinedScored;
        effectiveText = combined;
      }
    }
  }

  const top = scored[0];
  const second = scored[1];

  // Low confidence / unknown topic guardrail (< 0.70)
  if (!rawText || top.score === 0) {
    const preview = rawText.length > 60 ? `${rawText.slice(0, 57)}...` : rawText;
    return {
      category: 'Uncertain',
      categoryLabel: 'Clarification Needed',
      department: null,
      intent: 'Clarification Needed',
      priority: 'Medium',
      summary: preview ? `Clarification needed for: "${preview}"` : 'More details needed before routing.',
      language: detectedLanguage,
      confidence: 0.38,
      needsClarification: true,
      clarificationQuestion: preview
        ? `Regarding "${preview}", which area is this closest to—Hostel, Fees/Finance, Library, Exams, Student Counselling, or General Administration (ID card / Wi-Fi / campus facilities)?`
        : 'Could you describe your issue in a sentence so I can identify the right department?',
      assistantReply: preview
        ? `I received your message about "${preview}", but I want to be sure I don't send it to the wrong office. Could you share a bit more context or select the best-matching department below?`
        : 'Please share a brief description of your issue so I can route it accurately.',
      isSensitive: false,
      providerUsed: 'rule-fallback'
    };
  }

  if (top.score <= 2 && second.score === top.score) {
    return {
      category: top.dept.category,
      categoryLabel: 'Ambiguous Request',
      department: null,
      intent: 'Clarification Needed',
      priority: 'Medium',
      summary: `Request ("${rawText.slice(0, 60)}") may relate to ${top.dept.department} or ${second.dept.department}.`,
      language: detectedLanguage,
      confidence: 0.58,
      needsClarification: true,
      clarificationQuestion: `Your message could relate to either ${top.dept.department} or ${second.dept.department}. Which one matches your request best?`,
      assistantReply: `I see overlap between ${top.dept.department} and ${second.dept.department} for "${rawText.slice(0, 50)}". Please clarify slightly or choose a department below.`,
      suggestedDepartments: [top.dept.department, second.dept.department],
      isSensitive: top.dept.isSensitive || second.dept.isSensitive,
      providerUsed: 'rule-fallback'
    };
  }

  const dept = top.dept;
  const effLower = effectiveText.toLowerCase();
  let intent = dept.defaultIntent;
  for (const rule of dept.intentRules) {
    if (rule.match.some((m) => effLower.includes(m.toLowerCase()) || effectiveText.includes(m))) {
      intent = rule.intent;
      break;
    }
  }

  const confidence = Math.min(0.97, Number((0.78 + Math.min(top.score, 8) * 0.024).toFixed(2)));
  const priority = normalizePriority(dept.defaultPriority, effectiveText, dept.isSensitive);
  const summary = buildSummary(dept, intent, effectiveText, dept.isSensitive);

  const assistantReply = dept.isSensitive
    ? 'Thank you for reaching out. Your privacy and well-being matter deeply to us. I have prepared a confidential, discreet ticket routed directly to Student Counselling—only certified counsellors can view the details.'
    : `I understand your ${dept.categoryLabel.toLowerCase()} request (${intent.toLowerCase()}). I have prepared a ticket for ${dept.department}—you can review the details and confirm below.`;

  return {
    category: dept.category,
    categoryLabel: dept.categoryLabel,
    department: dept.department,
    intent,
    priority,
    summary,
    language: detectedLanguage,
    confidence,
    needsClarification: false,
    clarificationQuestion: null,
    assistantReply,
    isSensitive: dept.isSensitive,
    providerUsed: 'rule-fallback'
  };
}
