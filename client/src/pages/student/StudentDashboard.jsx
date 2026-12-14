import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BadgeCheck,
  BookOpenCheck,
  Bot,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileDiff,
  Inbox,
  Languages,
  Loader2,
  Send,
  ShieldCheck,
  Sparkles,
  Ticket
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatCard from '../../components/common/StatCard';
import { PriorityBadge, StatusBadge } from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

const SUGGESTED_QUESTIONS = [
  'I have a problem with my hostel room.',
  'I cannot pay my semester fees.',
  'I need help with my examination timetable.',
  'I want to access the library.',
  'I need counselling support.'
];

export default function StudentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState({ total: 0, open: 0, inProgress: 0, resolved: 0 });
  const [recentTickets, setRecentTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [prompt, setPrompt] = useState('');
  const [language, setLanguage] = useState('Auto');

  useEffect(() => {
    Promise.all([api.get('/tickets/stats'), api.get('/tickets')])
      .then(([statsRes, ticketsRes]) => {
        setStats(statsRes.data);
        setRecentTickets((ticketsRes.data.tickets || []).slice(0, 5));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function launchAssistant(text) {
    const clean = (text ?? prompt).trim();
    if (!clean) return;
    navigate('/student/assistant', {
      state: { initialPrompt: clean, languageHint: language }
    });
  }

  return (
    <DashboardLayout
      title={`Hello, ${user?.fullName}!`}
      subtitle="What can we help you with today?"
    >
      <div className="space-y-6">
        {/* KPI Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Requests"
            value={loading ? '—' : stats.total}
            subtitle="All submitted support tickets"
            icon={Ticket}
            tone="navy"
          />
          <StatCard
            title="Pending Requests"
            value={loading ? '—' : stats.open}
            subtitle="Awaiting department pickup"
            icon={Clock}
            tone="amber"
          />
          <StatCard
            title="In Progress"
            value={loading ? '—' : stats.inProgress}
            subtitle="Currently being resolved"
            icon={Inbox}
            tone="blue"
          />
          <StatCard
            title="Resolved Requests"
            value={loading ? '—' : stats.resolved}
            subtitle="Completed support tickets"
            icon={CheckCircle2}
            tone="emerald"
          />
        </div>

        {/* Prominent AI Assistant Section */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                AI-Powered Smart Routing
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-navy-900">How can we help you today?</h2>
              <p className="mt-1 text-sm text-slate-600">
                Describe your problem in your own language. Our AI will find the right department for you.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Languages className="w-4 h-4 text-slate-500" />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-navy-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="Auto">Auto-detect Language</option>
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
                <option value="Hinglish">Hinglish</option>
                <option value="Tamil">Tamil</option>
                <option value="Bengali">Bengali</option>
              </select>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              launchAssistant();
            }}
            className="space-y-4"
          >
            <div className="relative">
              <textarea
                rows={3}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Example: Mujhe hostel room allotment nahi hua hai. Main kisse contact karun? — or describe any fee, exam, library, ID card, or counselling need..."
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 pr-36 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
              />
              <button
                type="submit"
                disabled={!prompt.trim()}
                className="absolute bottom-3 right-3 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 disabled:bg-slate-300 text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors"
              >
                <Send className="w-4 h-4" />
                Send to AI
              </button>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-500 mb-2">Suggested questions:</p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => launchAssistant(q)}
                    className="px-3 py-1.5 rounded-xl bg-blue-50/70 hover:bg-blue-100 border border-blue-200/80 text-xs font-medium text-navy-900 transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </form>
        </section>

        {/* Recent Tickets */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-navy-900">Recent Support Requests</h3>
              <p className="text-xs text-slate-500">Live tracking of your routed university tickets</p>
            </div>
            <Link
              to="/student/tickets"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
            >
              View All Tickets
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="p-8 flex items-center justify-center text-slate-400 gap-2 text-sm">
              <Loader2 className="w-4 h-4 animate-spin" />
              Loading your tickets...
            </div>
          ) : recentTickets.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <Bot className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-medium text-slate-600">No support tickets yet.</p>
              <p className="text-xs text-slate-400">
                Use the AI Campus Assistant above to describe any campus issue.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3 font-semibold">Ticket ID</th>
                    <th className="px-6 py-3 font-semibold">Summary</th>
                    <th className="px-6 py-3 font-semibold">Department</th>
                    <th className="px-6 py-3 font-semibold">Priority</th>
                    <th className="px-6 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentTickets.map((t) => (
                    <tr
                      key={t.id}
                      onClick={() => navigate(`/student/tickets/${t.ticketCode}`)}
                      className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                    >
                      <td className="px-6 py-3.5 font-mono font-bold text-xs text-navy-900 whitespace-nowrap">
                        {t.ticketCode}
                      </td>
                      <td className="px-6 py-3.5 text-slate-700 max-w-md truncate">{t.aiSummary}</td>
                      <td className="px-6 py-3.5 text-slate-700 font-medium whitespace-nowrap">
                        {t.departmentName}
                      </td>
                      <td className="px-6 py-3.5 whitespace-nowrap">
                        <PriorityBadge priority={t.priority} />
                      </td>
                      <td className="px-6 py-3.5 whitespace-nowrap">
                        <StatusBadge status={t.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Resolution Verification Prompt (if any resolved ticket awaits student confirmation) */}
        {recentTickets.some((t) => t.resolutionVerification?.status === 'AWAITING_STUDENT') && (
          <section className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-emerald-950">
                  Resolution Verification Requested
                </p>
                <p className="text-xs text-emerald-800 mt-0.5">
                  One or more resolved tickets are awaiting your confirmation to verify the issue was truly fixed.
                </p>
              </div>
            </div>
            <Link
              to={`/student/tickets/${recentTickets.find((t) => t.resolutionVerification?.status === 'AWAITING_STUDENT').ticketCode}`}
              className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
            >
              Verify Resolution
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </section>
        )}

        {/* Campus Intelligence Quick Access */}
        <section className="space-y-3">
          <h3 className="text-base font-bold text-navy-900">Campus Intelligence Tools</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {[
              { title: 'Campus Pulse', desc: 'Hotspot problem detection', to: '/student/pulse', icon: Activity },
              { title: 'Eligibility Checker', desc: 'Scholarships & fee refunds', to: '/student/eligibility', icon: BadgeCheck },
              { title: 'Policy Impact', desc: 'What changed & impacts', to: '/student/policies', icon: FileDiff },
              { title: 'Deadline Conflicts', desc: 'Exam & deadline overlaps', to: '/student/deadlines', icon: CalendarClock },
              { title: 'Campus Resources', desc: 'Live library & lab seats', to: '/student/resources', icon: BookOpenCheck }
            ].map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.to}
                  to={tool.to}
                  className="bg-white rounded-xl border border-slate-200 hover:border-emerald-400 p-4 shadow-sm transition-all flex flex-col gap-2"
                >
                  <Icon className="w-5 h-5 text-emerald-600" />
                  <div>
                    <p className="text-xs font-bold text-navy-900">{tool.title}</p>
                    <p className="text-[11px] text-slate-500">{tool.desc}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
