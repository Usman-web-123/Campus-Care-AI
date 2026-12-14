import { AiAuditLog } from '../models/AiAuditLog.js';
import { ChatMessage } from '../models/ChatMessage.js';
import { classifyWithGemini, getAiReadiness } from '../ai/geminiClassifier.js';

export async function analyzeStudentIssue({ userId, message, languageHint = 'Auto' }) {
  const recentMessages = await ChatMessage.find({ userId })
    .sort({ createdAt: -1 })
    .limit(6)
    .lean();

  const studentMsg = await ChatMessage.create({
    userId,
    sender: 'student',
    message: message.trim(),
    languageHint
  });

  const classification = await classifyWithGemini(message.trim(), {
    languageHint,
    conversationContext: recentMessages.reverse()
  });

  await AiAuditLog.create({
    userId,
    inputText: message.trim(),
    providerUsed: classification.providerUsed,
    rawClassification: classification,
    confidence: classification.confidence
  });

  const aiMsg = await ChatMessage.create({
    userId,
    sender: 'ai',
    message: classification.assistantReply,
    languageHint: classification.language,
    classification
  });

  return {
    studentMessage: studentMsg,
    aiMessage: aiMsg,
    classification,
    engine: getAiReadiness()
  };
}

export async function getConversationHistory(userId) {
  return ChatMessage.find({ userId }).sort({ createdAt: 1 }).limit(100).lean();
}

export async function clearConversationHistory(userId) {
  await ChatMessage.deleteMany({ userId });
}

export function getEngineStatus() {
  return getAiReadiness();
}
