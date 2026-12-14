import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Clock,
  Loader2,
  Lock,
  RotateCcw,
  Send,
  ShieldCheck,
  Star
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { PriorityBadge, StatusBadge } from '../../components/common/StatusBadge';
import { api } from '../../services/api';

export default function TicketDetailPage() {
  const { id } = useParams();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [verifyRating, setVerifyRating] = useState(5);
  const [verifyFeedback, setVerifyFeedback] = useState('');
  const [error, setError] = useState('');

  function fetchTicket() {
    setLoading(true);
    api
      .get(`/tickets/${id}`)
      .then((res) => setTicket(res.data.ticket))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    fetchTicket();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handleReply(e) {
    e.preventDefault();
    if (!comment.trim() || !ticket) return;
    setSending(true);
    setError('');
    try {
      const res = await api.post(`/tickets/${ticket.id}/comments`, { message: comment });
      setTicket(res.data.ticket);
      setComment('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  async function handleVerifyResolution(resolved) {
    if (!ticket) return;
    setVerifying(true);
    setError('');
    try {
      const res = await api.post(`/tickets/${ticket.id}/verify-resolution`, {
        resolved,
        rating: verifyRating,
        feedback: verifyFeedback
      });
      setTicket(res.data.ticket);
      setVerifyFeedback('');
    } catch (err) {
      setError(err.message);
    } finally {
      setVerifying(false);
    }
  }

  return (
    <DashboardLayout
      title={ticket ? `Ticket ${ticket.ticketCode}` : 'Ticket Details'}
      subtitle={ticket ? `${ticket.departmentName} • ${ticket.intent}` : 'Loading ticket information'}
    >
      <div className="space-y-5">
        <Link
          to="/student/tickets"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-navy-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to My Tickets
        </Link>

        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 flex items-center justify-center gap-2 text-sm text-slate-400">
            <Loader2 className="w-4 h-4 animate-spin" />
            Loading ticket timeline...
          </div>
        ) : error && !ticket ? (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-sm text-rose-700">
            {error}
          </div>
        ) : (
          ticket && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Main Details & Audit Timeline */}
              <div className="lg:col-span-2 space-y-5">
                {ticket.isConfidential && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3 text-xs text-emerald-900">
                    <Lock className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>
                      <strong>Confidential Protection Active:</strong> Only you and certified Student Counselling staff can view this request.
                    </span>
                  </div>
                )}

                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono font-bold text-base text-navy-900">{ticket.ticketCode}</span>
                    <div className="flex items-center gap-2">
                      <PriorityBadge priority={ticket.priority} />
                      <StatusBadge status={ticket.status} />
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">AI Summary</p>
                    <p className="mt-1 text-base font-semibold text-navy-900">{ticket.aiSummary}</p>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                    <p className="text-xs font-semibold text-slate-500 mb-1">Original Student Message</p>
                    <p className="text-sm text-slate-800 whitespace-pre-wrap">{ticket.originalMessage}</p>
                  </div>
                </div>

                {/* Feature 5: Resolution Quality Verifier */}
                {(ticket.status === 'RESOLVED' ||
                  (ticket.resolutionVerification && ticket.resolutionVerification.status !== 'NONE')) && (
                  <div className="bg-white rounded-2xl border border-emerald-200 p-6 shadow-sm space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-navy-900">
                        <ShieldCheck className="w-5 h-5 text-emerald-600" />
                        <h3 className="text-base font-bold">Resolution Quality Verifier</h3>
                      </div>
                      {ticket.resolutionVerification?.aiQualityScore && (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          AI Resolution Quality: {ticket.resolutionVerification.aiQualityScore}%
                        </span>
                      )}
                    </div>

                    {ticket.resolutionVerification?.aiQualityAssessment && (
                      <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200/80 rounded-xl p-3">
                        {ticket.resolutionVerification.aiQualityAssessment}
                      </p>
                    )}

                    {ticket.resolutionVerification?.status === 'VERIFIED_RESOLVED' ? (
                      <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex items-center gap-3 text-xs text-emerald-900">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                        <div>
                          <p className="font-bold">
                            Verified Resolved by You ({ticket.resolutionVerification.rating || 5}/5)
                          </p>
                          <p className="mt-0.5 text-emerald-800">
                            {ticket.resolutionVerification.studentFeedback}
                          </p>
                        </div>
                      </div>
                    ) : ticket.resolutionVerification?.status === 'REOPENED_UNRESOLVED' ? (
                      <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 flex items-center gap-3 text-xs text-amber-900">
                        <RotateCcw className="w-5 h-5 text-amber-600 shrink-0" />
                        <div>
                          <p className="font-bold">Ticket Reopened — Still Unresolved</p>
                          <p className="mt-0.5">{ticket.resolutionVerification.studentFeedback}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3 pt-1">
                        <p className="text-xs font-semibold text-navy-900">
                          Was your problem actually resolved? Please verify before closing permanently:
                        </p>

                        <div className="flex items-center gap-1.5">
                          <span className="text-xs text-slate-500 mr-1">Quality Rating:</span>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setVerifyRating(star)}
                              className="p-1"
                            >
                              <Star
                                className={`w-4 h-4 ${
                                  star <= verifyRating
                                    ? 'fill-amber-400 text-amber-400'
                                    : 'text-slate-300'
                                }`}
                              />
                            </button>
                          ))}
                        </div>

                        <input
                          type="text"
                          value={verifyFeedback}
                          onChange={(e) => setVerifyFeedback(e.target.value)}
                          placeholder="Optional feedback (or explain what is still not working if reopening)..."
                          className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />

                        <div className="flex flex-wrap gap-2.5">
                          <button
                            type="button"
                            disabled={verifying}
                            onClick={() => handleVerifyResolution(true)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            Yes, Problem Resolved
                          </button>
                          <button
                            type="button"
                            disabled={verifying}
                            onClick={() => handleVerifyResolution(false)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-semibold"
                          >
                            <RotateCcw className="w-4 h-4" />
                            No, Still Unresolved (Reopen Ticket)
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Audit Timeline & Comments */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
                  <h3 className="text-base font-bold text-navy-900">Resolution & Activity Timeline</h3>

                  <div className="space-y-4">
                    {(ticket.updates || []).map((u, idx) => (
                      <div key={u.id || idx} className="relative pl-6 pb-4 border-l-2 border-slate-200 last:pb-0">
                        <span className="absolute -left-[7px] top-1 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white" />
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold text-navy-900">{u.actorName}</span>
                          <span className="text-[11px] text-slate-400">
                            {new Date(u.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-slate-700">{u.comment}</p>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleReply} className="pt-4 border-t border-slate-100 space-y-3">
                    {error && <p className="text-xs text-rose-600">{error}</p>}
                    <textarea
                      rows={2}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Add a follow-up message or clarification for the department team..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                    />
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={!comment.trim() || sending}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 disabled:bg-slate-300 text-white text-xs font-semibold transition-colors"
                      >
                        <Send className="w-3.5 h-3.5" />
                        {sending ? 'Sending...' : 'Send Reply'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>

              {/* Right Metadata Panel */}
              <div className="space-y-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4 text-xs">
                  <h4 className="font-bold text-sm text-navy-900">Routing Metadata</h4>
                  <div className="space-y-3">
                    <div>
                      <span className="text-slate-500 block">Assigned Department</span>
                      <span className="inline-flex items-center gap-1.5 font-semibold text-navy-900 text-sm mt-0.5">
                        <Building2 className="w-4 h-4 text-emerald-600" />
                        {ticket.departmentName}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Issue Category</span>
                      <span className="font-semibold text-slate-800">{ticket.category}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Detected Language</span>
                      <span className="font-semibold text-slate-800">{ticket.detectedLanguage}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">AI Confidence</span>
                      <span className="font-semibold text-emerald-700">
                        {Math.round((ticket.aiConfidence || 0) * 100)}% ({ticket.classificationSource})
                      </span>
                    </div>
                    <div className="pt-2 border-t border-slate-100 flex items-center gap-1.5 text-slate-500">
                      <Clock className="w-3.5 h-3.5" />
                      Created {new Date(ticket.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )
        )}
      </div>
    </DashboardLayout>
  );
}
