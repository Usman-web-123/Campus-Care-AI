import {
  analyzeStudentIssue,
  clearConversationHistory,
  getConversationHistory,
  getEngineStatus
} from '../services/aiTriageService.js';

export async function classifyMessage(req, res, next) {
  try {
    const { message, languageHint } = req.body;
    const result = await analyzeStudentIssue({
      userId: req.user._id,
      message,
      languageHint
    });
    return res.json({
      success: true,
      data: result,
      message: 'Issue analyzed successfully.'
    });
  } catch (err) {
    next(err);
  }
}

export async function getHistory(req, res, next) {
  try {
    const messages = await getConversationHistory(req.user._id);
    return res.json({
      success: true,
      data: {
        messages: messages.map((m) => ({
          id: m._id.toString(),
          sender: m.sender,
          message: m.message,
          languageHint: m.languageHint,
          classification: m.classification,
          linkedTicketCode: m.linkedTicketCode,
          createdAt: m.createdAt
        }))
      },
      message: 'Conversation history loaded.'
    });
  } catch (err) {
    next(err);
  }
}

export async function clearHistory(req, res, next) {
  try {
    await clearConversationHistory(req.user._id);
    return res.json({
      success: true,
      data: null,
      message: 'Conversation cleared.'
    });
  } catch (err) {
    next(err);
  }
}

export function engineStatus(req, res) {
  return res.json({
    success: true,
    data: getEngineStatus(),
    message: 'AI status retrieved.'
  });
}
