import { GoogleGenAI } from '@google/genai';
import { env } from '../config/env.js';
import {
  CANONICAL_DEPARTMENTS,
  buildSummary,
  detectLanguage,
  normalizePriority,
  runFallbackClassification
} from './fallbackClassifier.js';

let aiClient = null;
function getGeminiClient() {
  if (!env.geminiApiKey) return null;
  if (!aiClient) {
    aiClient = new GoogleGenAI({ apiKey: env.geminiApiKey });
  }
  return aiClient;
}

function validateGeminiOutput(raw, originalMessage, languageHint) {
  if (!raw || typeof raw !== 'object') return null;

  const matchedDept = CANONICAL_DEPARTMENTS.find(
    (d) =>
      d.department.toLowerCase() === String(raw.department || '').toLowerCase() ||
      d.category.toLowerCase() === String(raw.category || '').toLowerCase()
  );

  const confidence = Math.max(0, Math.min(1, Number(raw.confidence ?? 0.85) || 0.85));
  const rawNeedsClarification = Boolean(raw.needsClarification);
  const needsClarification = rawNeedsClarification || confidence < 0.7;

  if (!matchedDept && !needsClarification) {
    return null;
  }

  const isSensitive =
    Boolean(raw.isSensitive) ||
    matchedDept?.department === 'Student Counselling' ||
    String(raw.category || '').toLowerCase() === 'counselling';

  const resolvedDept = matchedDept || CANONICAL_DEPARTMENTS[5];
  const priority = normalizePriority(raw.priority || resolvedDept.defaultPriority, originalMessage, isSensitive);
  const language =
    typeof raw.language === 'string' && raw.language.trim()
      ? raw.language.trim()
      : detectLanguage(originalMessage, languageHint);

  const intent =
    typeof raw.intent === 'string' && raw.intent.trim()
      ? raw.intent.trim()
      : resolvedDept.defaultIntent;

  const summary =
    typeof raw.summary === 'string' && raw.summary.trim().length > 5
      ? raw.summary.trim()
      : buildSummary(resolvedDept, intent, originalMessage, isSensitive);

  return {
    category: needsClarification && !matchedDept ? 'Uncertain' : resolvedDept.category,
    categoryLabel: needsClarification ? 'Clarification Needed' : resolvedDept.categoryLabel,
    department: needsClarification ? null : resolvedDept.department,
    intent: needsClarification ? 'Clarification Needed' : intent,
    priority,
    summary,
    language,
    confidence: Number(confidence.toFixed(2)),
    needsClarification,
    clarificationQuestion: needsClarification
      ? raw.clarificationQuestion ||
        'Could you share a few more details so I can connect you to the exact right department?'
      : null,
    assistantReply:
      typeof raw.assistantReply === 'string' && raw.assistantReply.trim()
        ? raw.assistantReply.trim()
        : needsClarification
          ? 'Could you clarify your request a bit more, or pick a department manually below?'
          : isSensitive
            ? 'Your message will be handled discreetly and routed privately to Student Counselling.'
            : `I understand your request and recommend routing it to ${resolvedDept.department}.`,
    isSensitive,
    providerUsed: 'gemini'
  };
}

export async function classifyWithGemini(message, { languageHint = 'Auto', conversationContext = [] } = {}) {
  const client = getGeminiClient();
  if (!client) {
    return runFallbackClassification(message, languageHint, conversationContext);
  }

  const systemInstruction = `You are CampusCare AI, an intelligent multilingual university student support triage and routing engine.
Analyze the student's message (English, Hindi, Hinglish, or other languages) and classify it into ONE exact university department:
- "Library" (category: "Library")
- "Finance and Fees" (category: "Finance")
- "Hostel Administration" (category: "Hostel")
- "Examination Cell" (category: "Examinations")
- "Student Counselling" (category: "Counselling") -> MUST set "isSensitive": true for mental health, stress, depression, anxiety, harassment, or personal counselling requests, and reply warmly and discreetly.
- "General Administration" (category: "Administration")

Return ONLY valid JSON with this exact schema:
{
  "category": "Hostel",
  "department": "Hostel Administration",
  "intent": "Room Allocation",
  "priority": "Low|Medium|High|Urgent",
  "summary": "Concise 1-sentence English summary",
  "language": "Detected language e.g. English, Hindi, Hinglish",
  "confidence": 0.95,
  "needsClarification": false,
  "clarificationQuestion": null,
  "assistantReply": "Empathetic, helpful response to the student",
  "isSensitive": false
}
Rules:
- If the student asks a general question about CampusCare AI itself (e.g., "what is this website about?", "how does this work?", "who are you?"), answer their question clearly and warmly in "assistantReply" (explaining CampusCare AI helps students reach the right university department quickly in English, Hindi, or Hinglish), set "needsClarification": true, "confidence": 0.50, and invite them to describe any campus issue in "clarificationQuestion".
- If confidence < 0.70 or the message is vague, set "needsClarification": true and provide a helpful "clarificationQuestion".`;

  const historyBlock = conversationContext
    .slice(-4)
    .map((m) => `${m.sender === 'student' ? 'Student' : 'Assistant'}: ${m.message}`)
    .join('\n');

  const prompt = [
    languageHint && languageHint !== 'Auto' ? `User selected language hint: ${languageHint}` : '',
    historyBlock ? `Recent conversation:\n${historyBlock}` : '',
    `Student message: "${message}"`
  ]
    .filter(Boolean)
    .join('\n\n');

  const candidateModels = [...new Set([env.geminiModel, 'gemini-3.5-flash-lite', 'gemini-3-flash'])];

  for (const modelName of candidateModels) {
    try {
      const response = await client.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
          systemInstruction,
          temperature: 0.2,
          responseMimeType: 'application/json'
        }
      });

      const text = response?.text;
      if (!text) continue;

      const parsed = JSON.parse(text);
      const validated = validateGeminiOutput(parsed, message, languageHint);
      if (validated) return validated;
    } catch (err) {
      console.warn(`Gemini attempt (${modelName}) failed: ${err.message}`);
    }
  }

  return runFallbackClassification(message, languageHint, conversationContext);
}

export function getAiReadiness() {
  const configured = Boolean(env.geminiApiKey);
  return {
    geminiConfigured: configured,
    provider: configured ? 'Google Gemini API (@google/genai)' : 'Deterministic Rule-Based Fallback',
    model: configured ? env.geminiModel : 'rule-fallback-v1'
  };
}
