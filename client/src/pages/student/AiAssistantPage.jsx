import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Bot, Languages, Loader2, Send, Sparkles, Trash2 } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import ChatMessage from '../../components/ai/ChatMessage';
import TicketConfirmationModal from '../../components/ai/TicketConfirmationModal';
import { api } from '../../services/api';

const QUICK_EXAMPLES = [
  'Mujhe hostel room allotment nahi hua hai. Main kisse contact karun?',
  'My semester fee payment got debited twice via UPI.',
  'Where can I download my end-semester examination timetable?',
  'I am feeling stressed and anxious and want confidential counselling.'
];

export default function AiAssistantPage() {
  const location = useLocation();
  const [messages, setMessages] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [engineInfo, setEngineInfo] = useState(null);
  const [input, setInput] = useState('');
  const [languageHint, setLanguageHint] = useState(location.state?.languageHint || 'Auto');
  const [sending, setSending] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [creatingTicketId, setCreatingTicketId] = useState(null);
  const [confirmedTicket, setConfirmedTicket] = useState(null);
  const [error, setError] = useState('');

  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const initialHandledRef = useRef(false);

  useEffect(() => {
    Promise.all([api.get('/ai/history'), api.get('/departments'), api.get('/ai/status')])
      .then(([histRes, deptRes, statusRes]) => {
        setMessages(histRes.data.messages || []);
        setDepartments(deptRes.data.departments || []);
        setEngineInfo(statusRes.data);
      })
      .catch(() => {})
      .finally(() => setLoadingHistory(false));
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  useEffect(() => {
    const initialPrompt = location.state?.initialPrompt;
    const prefillPrompt = location.state?.prefillPrompt;
    if (!initialHandledRef.current && !loadingHistory) {
      if (initialPrompt) {
        initialHandledRef.current = true;
        sendMessage(initialPrompt, location.state?.languageHint || languageHint);
      } else if (prefillPrompt) {
        initialHandledRef.current = true;
        setInput(prefillPrompt);
        setTimeout(() => inputRef.current?.focus(), 50);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadingHistory]);

  async function sendMessage(textOverride, langOverride) {
    const text = (textOverride ?? input).trim();
    if (!text || sending) return;

    const chosenLang = langOverride || languageHint;
    setError('');
    if (!textOverride) setInput('');

    const tempId = `temp-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      { id: tempId, sender: 'student', message: text, languageHint: chosenLang }
    ]);
    setSending(true);

    try {
      const res = await api.post('/ai/classify', { message: text, languageHint: chosenLang });
      const { studentMessage, aiMessage } = res.data;
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== tempId),
        {
          id: studentMessage._id || studentMessage.id,
          sender: 'student',
          message: studentMessage.message,
          languageHint: studentMessage.languageHint
        },
        {
          id: aiMessage._id || aiMessage.id,
          sender: 'ai',
          message: aiMessage.message,
          languageHint: aiMessage.languageHint,
          classification: aiMessage.classification,
          linkedTicketCode: aiMessage.linkedTicketCode
        }
      ]);
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  async function handleClear() {
    await api.delete('/ai/history').catch(() => {});
    setMessages([]);
  }

  async function handleCreateTicket({ chatMessageId, classification, originalMessage, overrideDepartment }) {
    const targetDepartment = overrideDepartment || classification.department;
    if (!targetDepartment) return;

    setCreatingTicketId(chatMessageId);
    setError('');
    try {
      const res = await api.post('/tickets', {
        departmentName: targetDepartment,
        category: classification.category,
        intent: classification.intent,
        priority: classification.priority,
        summary: classification.summary,
        originalMessage,
        detectedLanguage: classification.language || 'English',
        aiConfidence: classification.confidence || 0.85,
        classificationSource:
          overrideDepartment && overrideDepartment !== classification.department
            ? 'manual'
            : classification.providerUsed || 'rule-fallback',
        isConfidential:
          Boolean(classification.isSensitive) || targetDepartment === 'Student Counselling',
        chatMessageId
      });

      const created = res.data.ticket;
      setMessages((prev) =>
        prev.map((m) =>
          m.id === chatMessageId ? { ...m, linkedTicketCode: created.ticketCode } : m
        )
      );
      setConfirmedTicket(created);
    } catch (err) {
      setError(err.message);
    } finally {
      setCreatingTicketId(null);
    }
  }

  function findPrecedingStudentMessage(index) {
    for (let i = index - 1; i >= 0; i -= 1) {
      if (messages[i].sender === 'student') {
        return messages[i].message;
      }
    }
    return '';
  }

  return (
    <DashboardLayout
      title="AI Campus Assistant"
      subtitle="Describe any campus problem in English, Hindi, or Hinglish for instant classification and routing"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col h-[calc(100vh-11rem)] min-h-[540px] overflow-hidden">
        {/* Top Bar */}
        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-navy-900 text-white flex items-center justify-center">
              <Bot className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <p className="text-sm font-bold text-navy-900">CampusCare Triage Engine</p>
              <p className="text-[11px] text-slate-500">
                {engineInfo?.provider || 'Multilingual AI Classification'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-2.5 py-1.5">
              <Languages className="w-3.5 h-3.5 text-slate-500" />
              <select
                value={languageHint}
                onChange={(e) => setLanguageHint(e.target.value)}
                className="text-xs font-semibold text-navy-900 bg-transparent focus:outline-none"
              >
                <option value="Auto">Auto-detect</option>
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
                <option value="Hinglish">Hinglish</option>
                <option value="Tamil">Tamil</option>
                <option value="Bengali">Bengali</option>
              </select>
            </div>

            <button
              type="button"
              onClick={handleClear}
              disabled={messages.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-700 disabled:opacity-40 text-xs font-semibold text-slate-600 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Conversation
            </button>
          </div>
        </div>

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-slate-50/40">
          {loadingHistory ? (
            <div className="h-full flex items-center justify-center text-slate-400 gap-2 text-sm">
              <Loader2 className="w-4 h-4 animate-spin" />
              Loading conversation history...
            </div>
          ) : messages.length === 0 ? (
            <div className="max-w-2xl mx-auto my-8 text-center space-y-5">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-navy-900 border border-blue-100 flex items-center justify-center mx-auto">
                <Sparkles className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-navy-900">
                  Start a conversation with CampusCare AI
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Tell us what you need help with in your own words. Try one of these examples:
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
                {QUICK_EXAMPLES.map((ex) => (
                  <button
                    key={ex}
                    type="button"
                    onClick={() => sendMessage(ex)}
                    className="p-3 rounded-xl bg-white border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/30 text-xs text-slate-700 font-medium transition-all shadow-xs"
                  >
                    “{ex}”
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m, idx) => (
              <ChatMessage
                key={m.id}
                msg={m}
                originalStudentText={findPrecedingStudentMessage(idx)}
                departments={departments}
                onCreateTicket={handleCreateTicket}
                creatingTicketId={creatingTicketId}
              />
            ))
          )}

          {sending && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-navy-900 text-white flex items-center justify-center">
                <Bot className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-500 flex items-center gap-2 shadow-sm">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600" />
                Analyzing language, intent, and department routing...
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Error Banner */}
        {error && (
          <div className="px-5 py-2 bg-rose-50 border-t border-rose-200 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        {/* Chat Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="p-4 bg-white border-t border-slate-200 flex items-end gap-3"
        >
          <textarea
            ref={inputRef}
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
            placeholder="Describe your campus problem in English, Hindi, or Hinglish..."
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || sending}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 disabled:bg-slate-300 text-white text-sm font-semibold shadow-sm transition-colors"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>

      <TicketConfirmationModal ticket={confirmedTicket} onClose={() => setConfirmedTicket(null)} />
    </DashboardLayout>
  );
}
