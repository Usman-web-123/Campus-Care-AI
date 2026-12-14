import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Languages,
  Lock,
  PhoneCall,
  Sparkles,
  Ticket
} from 'lucide-react';
import { PriorityBadge } from '../common/StatusBadge';

export default function ClassificationCard({
  classification,
  linkedTicketCode,
  departments = [],
  creating,
  onCreateTicket
}) {
  const [manualDept, setManualDept] = useState(classification.department || '');

  const confidencePct = Math.round((classification.confidence || 0) * 100);
  const needsClarification = Boolean(classification.needsClarification);
  const canSubmit = Boolean(manualDept || (!needsClarification && classification.department));

  return (
    <div className="mt-3 bg-slate-50 border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200/80">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-600" />
          <span className="text-xs font-bold uppercase tracking-wider text-navy-900">
            AI Classification Result
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-200">
            <Languages className="w-3 h-3" />
            {classification.language || 'English'}
          </span>
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
              confidencePct >= 70
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-amber-50 text-amber-700 border-amber-200'
            }`}
          >
            {confidencePct}% Confidence
          </span>
        </div>
      </div>

      {classification.isSensitive && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-start gap-2.5">
          <Lock className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <div className="text-xs text-emerald-950 space-y-1">
            <p className="font-semibold">Discreet & Confidential Routing Enabled</p>
            <p className="text-emerald-800">
              Your message will only be visible to certified Student Counselling staff. General administrators cannot read private details.
            </p>
            <p className="inline-flex items-center gap-1 font-medium text-emerald-900 pt-0.5">
              <PhoneCall className="w-3.5 h-3.5" />
              24/7 Campus Wellness Helpline: 1800-599-0019
            </p>
          </div>
        </div>
      )}

      {needsClarification ? (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 space-y-2">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-950">
              <p className="font-semibold">Clarification Needed Before Auto-Routing</p>
              <p className="mt-0.5 text-amber-900">{classification.clarificationQuestion}</p>
            </div>
          </div>
          <p className="text-[11px] text-amber-800">
            Reply in the chat with more details, or manually choose the right department below:
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="bg-white rounded-xl p-2.5 border border-slate-200/80">
            <span className="text-slate-500 block">Issue Category</span>
            <span className="font-semibold text-navy-900 text-sm">
              {classification.categoryLabel || classification.category}
            </span>
          </div>
          <div className="bg-white rounded-xl p-2.5 border border-slate-200/80">
            <span className="text-slate-500 block">Detected Intent</span>
            <span className="font-semibold text-navy-900 text-sm">{classification.intent}</span>
          </div>
          <div className="bg-white rounded-xl p-2.5 border border-slate-200/80">
            <span className="text-slate-500 block">Assigned Department</span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-navy-900 text-sm">
              <Building2 className="w-3.5 h-3.5 text-emerald-600" />
              {manualDept || classification.department}
            </span>
          </div>
          <div className="bg-white rounded-xl p-2.5 border border-slate-200/80 flex items-center justify-between">
            <div>
              <span className="text-slate-500 block">Priority</span>
              <div className="mt-0.5">
                <PriorityBadge priority={classification.priority} />
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl p-3 border border-slate-200/80 text-xs">
        <span className="text-slate-500 font-medium block mb-1">AI-Generated Summary</span>
        <p className="text-slate-800 font-medium">{classification.summary}</p>
      </div>

      {linkedTicketCode ? (
        <div className="flex flex-wrap items-center justify-between gap-2 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            Ticket {linkedTicketCode} created and routed!
          </div>
          <Link
            to={`/student/tickets/${linkedTicketCode}`}
            className="text-xs font-semibold text-navy-900 underline hover:text-emerald-700"
          >
            Track Ticket →
          </Link>
        </div>
      ) : (
        <div className="pt-1 flex flex-col sm:flex-row sm:items-center gap-2.5 justify-between">
          <div className="flex-1">
            <label className="block text-[11px] font-medium text-slate-500 mb-1">
              {needsClarification ? 'Manual Department Selection (Fallback)' : 'Override Department (Optional)'}
            </label>
            <select
              value={manualDept}
              onChange={(e) => setManualDept(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="">
                {needsClarification ? '-- Select a department --' : `Use AI Recommendation (${classification.department})`}
              </option>
              {departments.map((d) => (
                <option key={d.id} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            disabled={!canSubmit || creating}
            onClick={() => onCreateTicket(manualDept || classification.department)}
            className="sm:mt-4 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors"
          >
            <Ticket className="w-4 h-4" />
            {creating ? 'Creating Ticket...' : 'Create Support Ticket'}
          </button>
        </div>
      )}
    </div>
  );
}
