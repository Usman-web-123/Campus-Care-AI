import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, FileText, Loader2, ShieldCheck, Ticket, XCircle } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { api } from '../../services/api';

export default function EligibilityCheckerPage() {
  const navigate = useNavigate();
  const [rules, setRules] = useState([]);
  const [selectedKey, setSelectedKey] = useState('scholarship');
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [creatingTicket, setCreatingTicket] = useState(false);

  useEffect(() => {
    api
      .get('/intelligence/eligibility/rules')
      .then((res) => {
        const list = res.data.rules || [];
        setRules(list);
        if (list.length > 0) {
          initDefaults(list[0]);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function initDefaults(rule) {
    const defaults = {};
    (rule.fields || []).forEach((f) => {
      defaults[f.name] = f.defaultValue;
    });
    setAnswers(defaults);
    setResult(null);
  }

  function handleSelectService(rule) {
    setSelectedKey(rule.key);
    initDefaults(rule);
  }

  const activeRule = rules.find((r) => r.key === selectedKey);

  async function handleCheck(e) {
    e.preventDefault();
    setChecking(true);
    try {
      const res = await api.post('/intelligence/eligibility/check', {
        serviceKey: selectedKey,
        answers
      });
      setResult(res.data);
    } finally {
      setChecking(false);
    }
  }

  async function handleCreatePrefilledTicket() {
    if (!result) return;
    setCreatingTicket(true);
    try {
      const res = await api.post('/tickets', {
        departmentName: result.department,
        category: result.department,
        intent: result.serviceTitle,
        priority: 'Medium',
        summary: result.prefilledSummary,
        originalMessage: `${result.serviceTitle} — ${result.prefilledSummary}`,
        detectedLanguage: 'English',
        aiConfidence: 0.99,
        classificationSource: 'manual'
      });
      navigate(`/student/tickets/${res.data.ticket.ticketCode}`);
    } finally {
      setCreatingTicket(false);
    }
  }

  return (
    <DashboardLayout
      title="Smart Eligibility Checker"
      subtitle="Verify your eligibility for scholarships, fee refunds, hostel transfers, and exam services using official rules"
    >
      {loading ? (
        <div className="p-12 flex items-center justify-center gap-2 text-sm text-slate-400">
          <Loader2 className="w-5 h-5 animate-spin" />
          Loading official university rules...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Service Selector + Form */}
          <div className="lg:col-span-6 space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                1. Choose University Service
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {rules.map((r) => (
                  <button
                    key={r.key}
                    type="button"
                    onClick={() => handleSelectService(r)}
                    className={`text-left p-3.5 rounded-xl border transition-all ${
                      selectedKey === r.key
                        ? 'bg-navy-900 text-white border-navy-900 shadow-sm'
                        : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <p className="text-xs font-bold">{r.title}</p>
                    <p className={`text-[11px] mt-0.5 ${selectedKey === r.key ? 'text-emerald-300' : 'text-slate-500'}`}>
                      {r.department}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {activeRule && (
              <form onSubmit={handleCheck} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                <div>
                  <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                    {activeRule.officialRuleRef}
                  </span>
                  <h3 className="mt-2 text-lg font-bold text-navy-900">{activeRule.title}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{activeRule.description}</p>
                </div>

                <div className="space-y-3 pt-1">
                  {activeRule.fields.map((f) => (
                    <div key={f.name}>
                      {f.type === 'boolean' ? (
                        <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                          <span className="text-xs font-semibold text-slate-800">{f.label}</span>
                          <input
                            type="checkbox"
                            checked={Boolean(answers[f.name])}
                            onChange={(e) => setAnswers({ ...answers, [f.name]: e.target.checked })}
                            className="w-4 h-4 accent-emerald-600"
                          />
                        </label>
                      ) : (
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            {f.label}
                          </label>
                          <input
                            type="number"
                            step={f.step || '1'}
                            required
                            value={answers[f.name] ?? ''}
                            onChange={(e) => setAnswers({ ...answers, [f.name]: e.target.value })}
                            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={checking}
                  className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition-colors"
                >
                  {checking ? 'Evaluating Rules...' : 'Check My Eligibility'}
                </button>
              </form>
            )}
          </div>

          {/* Evaluation Result */}
          <div className="lg:col-span-6">
            {!result ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3 shadow-sm">
                <ShieldCheck className="w-10 h-10 text-emerald-600 mx-auto" />
                <h3 className="text-base font-bold text-navy-900">Instant Official Rule Evaluation</h3>
                <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
                  Fill in your academic or fee details on the left and click <strong>Check My Eligibility</strong> to see a rule-by-rule breakdown and required documents.
                </p>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
                <div
                  className={`rounded-xl p-4 border flex items-start gap-3 ${
                    result.eligible
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : 'bg-amber-50 border-amber-200 text-amber-950'
                  }`}
                >
                  {result.eligible ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="text-sm font-bold">{result.statusLabel}</p>
                    <p className="text-xs mt-1">{result.recommendation}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Rule-by-Rule Verification
                  </p>
                  {result.checks.map((chk) => (
                    <div
                      key={chk.label}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        {chk.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                        )}
                        <span className="font-semibold text-slate-800">{chk.label}</span>
                      </div>
                      <span className="text-slate-500 font-medium">{chk.detail}</span>
                    </div>
                  ))}
                </div>

                <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-4 space-y-2">
                  <p className="text-xs font-bold text-navy-900 flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-emerald-600" />
                    Required Documents
                  </p>
                  <ul className="list-disc list-inside text-xs text-slate-700 space-y-1">
                    {result.requiredDocuments.map((doc) => (
                      <li key={doc}>{doc}</li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  disabled={creatingTicket}
                  onClick={handleCreatePrefilledTicket}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold shadow-sm transition-colors"
                >
                  <Ticket className="w-4 h-4" />
                  {creatingTicket
                    ? 'Creating Ticket...'
                    : `Raise Support Ticket with ${result.department}`}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
