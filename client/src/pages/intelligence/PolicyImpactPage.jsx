import React, { useEffect, useState } from 'react';
import { Building2, CheckCircle2, FileDiff, Loader2, Sparkles } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { api } from '../../services/api';

const SAMPLE_OLD =
  'Library books can be borrowed for 14 days with a late fine of ₹5 per day. Physical library cards are mandatory at the circulation desk.';
const SAMPLE_NEW =
  'Library books can now be borrowed for 21 days with a 2-day grace period before a ₹3 per day fine applies. Both digital Student ID QR codes on the portal and physical cards are accepted at circulation desks.';

export default function PolicyImpactPage() {
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    title: '',
    category: 'Academic & Campus Policy',
    effectiveDate: new Date().toISOString().slice(0, 10),
    oldPolicyText: '',
    newPolicyText: ''
  });

  useEffect(() => {
    api
      .get('/intelligence/policies')
      .then((res) => setPolicies(res.data.policies || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function loadSample() {
    setForm({
      title: 'Updated Library Borrowing Period & Digital ID Policy',
      category: 'Library Services',
      effectiveDate: new Date().toISOString().slice(0, 10),
      oldPolicyText: SAMPLE_OLD,
      newPolicyText: SAMPLE_NEW
    });
  }

  async function handleAnalyze(e) {
    e.preventDefault();
    setAnalyzing(true);
    setError('');
    try {
      const res = await api.post('/intelligence/policies/analyze', form);
      setPolicies((prev) => [res.data.policy, ...prev]);
      setForm({
        title: '',
        category: 'Academic & Campus Policy',
        effectiveDate: new Date().toISOString().slice(0, 10),
        oldPolicyText: '',
        newPolicyText: ''
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setAnalyzing(false);
    }
  }

  return (
    <DashboardLayout
      title="Policy Change Impact Analyzer"
      subtitle="AI identifies what changed in updated university policies and which student services are affected"
    >
      <div className="space-y-6">
        {/* Interactive Policy Comparison Analyzer */}
        <form onSubmit={handleAnalyze} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileDiff className="w-5 h-5 text-emerald-600" />
              <h2 className="text-base font-bold text-navy-900">Analyze Policy Update with AI</h2>
            </div>
            <button
              type="button"
              onClick={loadSample}
              className="text-xs font-semibold text-navy-900 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-3 py-1.5 rounded-xl transition-colors"
            >
              Load Sample Policy Comparison
            </button>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Policy update title..."
              className="sm:col-span-2 rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <input
              type="date"
              required
              value={form.effectiveDate}
              onChange={(e) => setForm({ ...form, effectiveDate: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Previous Policy Text</label>
              <textarea
                rows={3}
                required
                value={form.oldPolicyText}
                onChange={(e) => setForm({ ...form, oldPolicyText: e.target.value })}
                placeholder="Paste the older university rule..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Updated Policy Text</label>
              <textarea
                rows={3}
                required
                value={form.newPolicyText}
                onChange={(e) => setForm({ ...form, newPolicyText: e.target.value })}
                placeholder="Paste the new/revised rule..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={analyzing}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 disabled:bg-slate-300 text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors"
            >
              <Sparkles className="w-4 h-4 text-emerald-400" />
              {analyzing ? 'Analyzing Impact...' : 'Analyze Policy Impact'}
            </button>
          </div>
        </form>

        {/* Policy Updates Feed */}
        {loading ? (
          <div className="p-10 flex items-center justify-center gap-2 text-sm text-slate-400">
            <Loader2 className="w-4 h-4 animate-spin" />
            Loading university policy updates...
          </div>
        ) : (
          <div className="space-y-5">
            {policies.map((p) => (
              <div key={p._id || p.title} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold text-emerald-700">
                      Effective {p.effectiveDate} • {p.publishedBy}
                    </span>
                    <h3 className="text-lg font-bold text-navy-900 mt-0.5">{p.title}</h3>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                      p.analysis?.riskLevel === 'High'
                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                        : 'bg-blue-50 text-blue-700 border-blue-200'
                    }`}
                  >
                    {p.analysis?.riskLevel || 'Medium'} Impact
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-rose-50/50 border border-rose-100">
                    <span className="font-bold text-rose-800 block mb-1">Previous Rule</span>
                    <p className="text-slate-700">{p.oldPolicyText}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-emerald-50/50 border border-emerald-100">
                    <span className="font-bold text-emerald-800 block mb-1">Updated Rule</span>
                    <p className="text-slate-700">{p.newPolicyText}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-1 text-xs">
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80 space-y-2">
                    <p className="font-bold text-navy-900">What Changed</p>
                    <ul className="space-y-1.5 text-slate-700">
                      {(p.analysis?.summaryOfChanges || []).map((c, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80 space-y-2">
                    <p className="font-bold text-navy-900">Affected Departments & Services</p>
                    <div className="flex flex-wrap gap-1.5">
                      {(p.analysis?.affectedDepartments || []).map((d) => (
                        <span
                          key={d}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-navy-900 text-white font-semibold text-[11px]"
                        >
                          <Building2 className="w-3 h-3 text-emerald-400" />
                          {d}
                        </span>
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {(p.analysis?.impactedServices || []).map((s) => (
                        <span key={s} className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-800 border border-blue-200 text-[11px]">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80 space-y-2">
                    <p className="font-bold text-navy-900">Student Action Checklist</p>
                    <ul className="list-disc list-inside space-y-1.5 text-slate-700">
                      {(p.analysis?.actionRequiredByStudents || []).map((a, idx) => (
                        <li key={idx}>{a}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
