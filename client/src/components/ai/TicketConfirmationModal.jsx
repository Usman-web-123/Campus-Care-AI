import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Lock, X } from 'lucide-react';
import { PriorityBadge, StatusBadge } from '../common/StatusBadge';

export default function TicketConfirmationModal({ ticket, onClose }) {
  if (!ticket) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-xl relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-3">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-navy-900">Support Ticket Confirmed</h3>
          <p className="text-xs text-slate-500 mt-1">
            Your request has been logged and automatically routed to the assigned department.
          </p>

          <div className="mt-4 w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-left space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Ticket ID</span>
              <span className="font-mono font-bold text-sm text-navy-900">{ticket.ticketCode}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Assigned Department</span>
              <span className="font-semibold text-slate-900">{ticket.departmentName}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Status</span>
              <StatusBadge status={ticket.status} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Priority</span>
              <PriorityBadge priority={ticket.priority} />
            </div>
            {ticket.isConfidential && (
              <div className="pt-2 border-t border-slate-200 flex items-center gap-1.5 text-emerald-700 font-medium">
                <Lock className="w-3.5 h-3.5" />
                Confidential Counselling Protection Active
              </div>
            )}
          </div>

          <div className="mt-5 w-full flex flex-col sm:flex-row gap-2.5">
            <Link
              to={`/student/tickets/${ticket.ticketCode}`}
              onClick={onClose}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold transition-colors"
            >
              Track Ticket
              <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Stay in Chat
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
