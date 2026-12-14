import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Building2,
  CheckCircle2,
  Clock,
  Compass,
  CreditCard,
  FileCheck2,
  GraduationCap,
  HeartHandshake,
  HelpCircle,
  Languages,
  Layers,
  Lock,
  MessageSquareText,
  Radar,
  ShieldCheck,
  Sparkles,
  Ticket,
  X
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Logo from '../components/common/Logo';
import LiveVisitorsBadge from '../components/common/LiveVisitorsBadge';

const PREVIEW_SCENARIOS = [
  {
    label: 'Hinglish • Hostel',
    input: 'Mujhe hostel room allotment nahi hua hai. Main kisse contact karun?',
    category: 'Hostel Accommodation',
    intent: 'Room Allocation',
    department: 'Hostel Administration',
    priority: 'Medium',
    language: 'Hinglish',
    confidence: '95%',
    ticketId: 'CC-2026-1042'
  },
  {
    label: 'English • Finance',
    input: 'My semester fee payment failed twice from UPI but money got deducted.',
    category: 'Finance & Fees',
    intent: 'Payment Failure / Refund',
    department: 'Finance and Fees',
    priority: 'High',
    language: 'English',
    confidence: '97%',
    ticketId: 'CC-2026-1043'
  },
  {
    label: 'Discreet • Counselling',
    input: 'I am feeling very anxious about exams and need someone to talk to privately.',
    category: 'Student Counselling',
    intent: 'Confidential Counselling',
    department: 'Student Counselling',
    priority: 'High',
    language: 'English',
    confidence: '98%',
    ticketId: 'CC-2026-1044',
    confidential: true
  }
];

const DEPARTMENTS = [
  {
    name: 'Library',
    icon: BookOpen,
    desc: 'Book circulation, digital journals, library card activation, and remote research portal access.',
    sla: '12h SLA'
  },
  {
    name: 'Finance and Fees',
    icon: CreditCard,
    desc: 'Semester tuition payments, double-debit refunds, receipts, and scholarship disbursements.',
    sla: '24h SLA'
  },
  {
    name: 'Hostel Administration',
    icon: Building2,
    desc: 'Hostel room allotment, room transfers, mess queries, and maintenance requests.',
    sla: '12h SLA'
  },
  {
    name: 'Examination Cell',
    icon: GraduationCap,
    desc: 'Exam timetables, hall tickets, grade cards, revaluation, and supplementary queries.',
    sla: '24h SLA'
  },
  {
    name: 'Student Counselling',
    icon: HeartHandshake,
    desc: 'Private, discreet mental wellness support, stress counselling, and confidential guidance.',
    sla: '4h Priority SLA'
  },
  {
    name: 'General Administration',
    icon: FileCheck2,
    desc: 'Student ID cards, bonafide certificates, transcripts, campus Wi-Fi, and bus passes.',
    sla: '24h SLA'
  }
];

const STEPS = [
  {
    num: '01',
    title: 'Describe your problem',
    desc: 'Type your campus issue naturally in English, Hindi, or Hinglish—no confusing forms.'
  },
  {
    num: '02',
    title: 'AI understands your request',
    desc: 'Gemini AI detects language, intent, urgency, and sensitivity in real time.'
  },
  {
    num: '03',
    title: 'System identifies the correct department',
    desc: 'Automatic routing matches your issue to the exact university office—or asks to clarify.'
  },
  {
    num: '04',
    title: 'A support ticket is generated',
    desc: 'Confirm once to receive a unique Ticket ID (e.g. CC-2026-1042) with an AI summary.'
  },
  {
    num: '05',
    title: 'Track your resolution',
    desc: 'Follow live status updates, staff replies, and resolution history from one dashboard.'
  }
];

const FOOTER_INFO = {
  About:
    'CampusCare AI is built for ServiceNow Co-Innovation Day (Track 1: Student Triage & Routing). It centralizes fragmented university helpdesks into one intelligent, multilingual student support portal.',
  Contact:
    'Campus Support Operations Desk • Main Admin Building, Ground Floor • Email: support@campuscare.edu • 24/7 Wellness Helpline: 1800-599-0019',
  'Privacy Policy':
    'All student queries are encrypted in transit and stored securely. Requests routed to Student Counselling are flagged Confidential so only certified counsellors can read sensitive details.',
  Help:
    'Need assistance? Sign in with your University Email or Student ID, open the AI Campus Assistant, and describe your issue in plain language. You can also test immediately using our Demo Accounts on the Login page.'
};

export default function LandingPage() {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [footerModal, setFooterModal] = useState(null);
  const activeScenario = PREVIEW_SCENARIOS[scenarioIdx];

  return (
    <div id="home" className="min-h-screen bg-white text-slate-900">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-navy-900 text-xs font-semibold">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                  ServiceNow Co-Innovation Day • Track 1
                </div>
                <LiveVisitorsBadge />
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold text-navy-900 tracking-tight leading-[1.12]">
                Your Campus. One Platform. Every Solution.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Get the right help from the right department, without the confusion. Let AI understand your problem and connect you to the right support team.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition-colors"
                >
                  Get Started
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#how-it-works"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-slate-100 text-navy-900 border border-slate-200 text-sm font-semibold shadow-sm transition-colors"
                >
                  Explore How It Works
                </a>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500 font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  English, Hindi & Hinglish
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  6 University Departments
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Discreet Counselling Privacy
                </span>
              </div>
            </div>

            {/* Interactive Live AI Triage Preview */}
            <div className="lg:col-span-6">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden">
                <div className="bg-navy-900 px-5 py-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Bot className="w-5 h-5 text-emerald-400" />
                    <span className="text-sm font-semibold text-white">CampusCare AI Live Triage Preview</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                    Interactive Demo
                  </span>
                </div>

                <div className="p-5 space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {PREVIEW_SCENARIOS.map((sc, idx) => (
                      <button
                        key={sc.label}
                        type="button"
                        onClick={() => setScenarioIdx(idx)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                          idx === scenarioIdx
                            ? 'bg-navy-900 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {sc.label}
                      </button>
                    ))}
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                      Student Message ({activeScenario.language})
                    </p>
                    <p className="text-sm font-medium text-navy-900">“{activeScenario.input}”</p>
                  </div>

                  <div className="bg-white border border-emerald-200 rounded-xl p-4 space-y-3 shadow-xs">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                        <Sparkles className="w-4 h-4" />
                        AI Classification Output
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {activeScenario.confidence} Match
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 text-xs">
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                        <span className="text-slate-500 block">Category</span>
                        <span className="font-semibold text-navy-900">{activeScenario.category}</span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                        <span className="text-slate-500 block">Assigned Department</span>
                        <span className="font-semibold text-emerald-700">{activeScenario.department}</span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                        <span className="text-slate-500 block">Detected Intent</span>
                        <span className="font-semibold text-navy-900">{activeScenario.intent}</span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                        <span className="text-slate-500 block">Ticket Generated</span>
                        <span className="font-mono font-bold text-navy-900">{activeScenario.ticketId}</span>
                      </div>
                    </div>

                    {activeScenario.confidential && (
                      <div className="flex items-center gap-2 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                        <Lock className="w-3.5 h-3.5 shrink-0" />
                        Confidential flag enabled — visible only to Student Counselling staff.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem & Solution */}
      <section id="about" className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-slate-50 rounded-2xl border border-slate-200 p-7 space-y-4">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <Compass className="w-5 h-5" />
              </div>
              <h2 className="text-2xl font-bold text-navy-900">The Problem</h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                New university students regularly face issues with fee payments, hostel room allocation, library portals, exam timetables, ID cards, or personal counselling—yet they rarely know which office handles what.
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 shrink-0" />
                  Students rely on seniors, faculty, or visiting multiple physical counters.
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 shrink-0" />
                  Misrouted emails and forms bounce between offices, causing frustrating delays.
                </li>
              </ul>
            </div>

            <div className="bg-blue-50/50 rounded-2xl border border-blue-200/80 p-7 space-y-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <Radar className="w-5 h-5" />
              </div>
              <h2 className="text-2xl font-bold text-navy-900">Our Solution</h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                CampusCare AI provides a single intelligent entry point. Students describe their issue naturally in their preferred language, and our AI triage engine understands, summarizes, and routes the request automatically.
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                  Zero guesswork—automatic category, priority, and department matching.
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                  Built-in clarification guardrails and private handling for sensitive counselling requests.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-16 lg:py-20 bg-slate-50 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">Workflow</span>
            <h2 className="mt-2 text-3xl font-bold text-navy-900">How CampusCare AI Works</h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600">
              From natural-language student message to verified departmental resolution in five streamlined steps.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {STEPS.map((step) => (
              <div key={step.num} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-navy-900 text-white text-xs font-bold mb-4">
                  {step.num}
                </span>
                <h3 className="text-base font-bold text-navy-900 mb-2">{step.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Supported Departments */}
      <section id="departments" className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">Routing Targets</span>
              <h2 className="mt-2 text-3xl font-bold text-navy-900">Supported University Departments</h2>
            </div>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-emerald-700"
            >
              Sign in to submit a request
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {DEPARTMENTS.map((dept) => {
              const Icon = dept.icon;
              return (
                <div
                  key={dept.name}
                  className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-blue-200 transition-all"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-11 h-11 rounded-xl bg-blue-50 text-navy-900 border border-blue-100 flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {dept.sla}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-navy-900">{dept.name}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{dept.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-16 bg-navy-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold">Why Universities Choose CampusCare AI</h2>
            <p className="mt-2 text-sm sm:text-base text-slate-300">
              Built for speed, clarity, and student trust across every campus desk.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {[
              { icon: Clock, title: 'Faster support', desc: 'Instant AI triage eliminates manual ticket sorting.' },
              { icon: Layers, title: 'Reduced confusion', desc: 'Students never guess which campus office to visit.' },
              { icon: Languages, title: 'Multilingual communication', desc: 'Supports English, Hindi, Hinglish, and more.' },
              { icon: Ticket, title: 'Transparent ticket tracking', desc: 'Live status timeline from OPEN to RESOLVED.' },
              { icon: ShieldCheck, title: 'Centralized student support', desc: 'Unified operations for Students, Staff, and Admins.' }
            ].map((b) => {
              const Icon = b.icon;
              return (
                <div key={b.title} className="bg-navy-800/80 border border-navy-700 rounded-2xl p-5">
                  <Icon className="w-6 h-6 text-emerald-400 mb-3" />
                  <h3 className="font-semibold text-sm text-white">{b.title}</h3>
                  <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">{b.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <Logo size="sm" />
          <div className="flex flex-wrap items-center gap-6 text-sm text-slate-600 font-medium">
            {Object.keys(FOOTER_INFO).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setFooterModal(key)}
                className="hover:text-navy-900 transition-colors"
              >
                {key}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-400">
            © {new Date().getFullYear()} CampusCare AI • ServiceNow Co-Innovation Day
          </p>
        </div>
      </footer>

      {footerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-xl relative">
            <button
              type="button"
              onClick={() => setFooterModal(null)}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-navy-900 mb-2">
              <HelpCircle className="w-5 h-5 text-emerald-600" />
              <h3 className="text-lg font-bold">{footerModal}</h3>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">{FOOTER_INFO[footerModal]}</p>
          </div>
        </div>
      )}
    </div>
  );
}
