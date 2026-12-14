import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Calendar, Clock, Loader2, MapPin, Plus, Ticket, Trash2 } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

const TYPE_BADGES = {
  EXAM: 'bg-rose-50 text-rose-700 border-rose-200',
  ASSIGNMENT: 'bg-amber-50 text-amber-700 border-amber-200',
  FEE_DEADLINE: 'bg-blue-50 text-blue-700 border-blue-200',
  EVENT: 'bg-emerald-50 text-emerald-700 border-emerald-200'
};

export default function DeadlineConflictsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [conflicts, setConflicts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const defaultDate = new Date(Date.now() + 3 * 86400 * 1000).toISOString().slice(0, 10);
  const [form, setForm] = useState({
    title: '',
    eventType: 'ASSIGNMENT',
    courseCode: '',
    date: defaultDate,
    startHour: '10:00',
    endHour: '12:00',
    location: 'Main Campus'
  });

  useEffect(() => {
    api
      .get('/intelligence/deadlines')
      .then((res) => {
        setEvents(res.data.events || []);
        setConflicts(res.data.conflicts || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const startTime = new Date(`${form.date}T${form.startHour}:00`).toISOString();
      const endTime = new Date(`${form.date}T${form.endHour}:00`).toISOString();
      const res = await api.post('/intelligence/deadlines', {
        title: form.title,
        eventType: form.eventType,
        courseCode: form.courseCode || 'PERSONAL',
        startTime,
        endTime,
        location: form.location
      });
      setEvents(res.data.events || []);
      setConflicts(res.data.conflicts || []);
      setForm((prev) => ({ ...prev, title: '', courseCode: '' }));
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    const res = await api.delete(`/intelligence/deadlines/${id}`).catch(() => null);
    if (res) {
      setEvents(res.data.events || []);
      setConflicts(res.data.conflicts || []);
    }
  }

  async function handleRaiseConflictTicket(conflict) {
    try {
      const res = await api.post('/tickets', {
        departmentName: 'Examination Cell',
        category: 'Examinations',
        intent: 'Examination Timetable Conflict',
        priority: conflict.severity === 'CRITICAL' ? 'High' : 'Medium',
        summary: conflict.message,
        originalMessage: `Detected schedule conflict: ${conflict.message}`,
        detectedLanguage: 'English',
        aiConfidence: 0.99,
        classificationSource: 'manual'
      });
      navigate(`/student/tickets/${res.data.ticket.ticketCode}`);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <DashboardLayout
      title="Deadline Conflict Detector"
      subtitle="Automatically detects overlapping examination schedules, assignment deadlines, and academic events"
    >
      {loading ? (
        <div className="p-12 flex items-center justify-center gap-2 text-sm text-slate-400">
          <Loader2 className="w-5 h-5 animate-spin" />
          Scanning academic calendar for overlaps...
        </div>
      ) : (
        <div className="space-y-6">
          {/* Conflict Alerts */}
          <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle
                  className={`w-5 h-5 ${conflicts.length > 0 ? 'text-rose-600' : 'text-emerald-600'}`}
                />
                <h2 className="text-base font-bold text-navy-900">
                  Detected Schedule Conflicts ({conflicts.length})
                </h2>
              </div>
            </div>

            {conflicts.length === 0 ? (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-xs font-medium text-emerald-800">
                No overlapping exams or deadline conflicts detected in your current schedule.
              </div>
            ) : (
              <div className="space-y-3">
                {conflicts.map((c) => (
                  <div
                    key={c.id}
                    className={`rounded-xl border p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                      c.severity === 'CRITICAL'
                        ? 'bg-rose-50/70 border-rose-200'
                        : 'bg-amber-50/70 border-amber-200'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            c.severity === 'CRITICAL'
                              ? 'bg-rose-600 text-white'
                              : 'bg-amber-500 text-white'
                          }`}
                        >
                          {c.severity} • {c.type.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-navy-900">{c.message}</p>
                      <p className="text-xs text-slate-700">{c.recommendation}</p>
                    </div>

                    {user?.role === 'student' && (
                      <button
                        type="button"
                        onClick={() => handleRaiseConflictTicket(c)}
                        className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold shadow-sm"
                      >
                        <Ticket className="w-3.5 h-3.5" />
                        Report to Exam Cell
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Add Personal Deadline / Exam */}
            <form
              onSubmit={handleAdd}
              className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3.5 h-fit"
            >
              <div className="flex items-center gap-2 text-navy-900">
                <Plus className="w-4 h-4 text-emerald-600" />
                <h3 className="text-sm font-bold">Add Exam / Assignment / Event</h3>
              </div>

              {error && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
                  {error}
                </div>
              )}

              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Event or assignment title"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />

              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={form.eventType}
                  onChange={(e) => setForm({ ...form, eventType: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
                >
                  <option value="ASSIGNMENT">Assignment</option>
                  <option value="EXAM">Exam</option>
                  <option value="FEE_DEADLINE">Fee Deadline</option>
                  <option value="EVENT">Academic Event</option>
                </select>
                <input
                  type="text"
                  value={form.courseCode}
                  onChange={(e) => setForm({ ...form, courseCode: e.target.value })}
                  placeholder="Course (e.g. CS301)"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Date</label>
                <input
                  type="date"
                  required
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Start Time</label>
                  <input
                    type="time"
                    required
                    value={form.startHour}
                    onChange={(e) => setForm({ ...form, startHour: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">End Time</label>
                  <input
                    type="time"
                    required
                    value={form.endHour}
                    onChange={(e) => setForm({ ...form, endHour: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="Location"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />

              <button
                type="submit"
                disabled={saving}
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm"
              >
                {saving ? 'Checking Conflicts...' : 'Add & Check Conflicts'}
              </button>
            </form>

            {/* Schedule Timeline */}
            <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-600" />
                <h3 className="text-base font-bold text-navy-900">Upcoming Exams & Deadlines</h3>
              </div>

              <div className="divide-y divide-slate-100">
                {events.map((ev) => (
                  <div key={ev.id} className="py-3.5 flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                            TYPE_BADGES[ev.eventType] || TYPE_BADGES.EVENT
                          }`}
                        >
                          {ev.eventType.replace('_', ' ')}
                        </span>
                        <span className="font-mono text-xs font-bold text-slate-500">{ev.courseCode}</span>
                      </div>
                      <p className="text-sm font-bold text-navy-900">{ev.title}</p>
                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {new Date(ev.startTime).toLocaleDateString()} •{' '}
                          {new Date(ev.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} –{' '}
                          {new Date(ev.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          {ev.location}
                        </span>
                      </div>
                    </div>

                    {ev.isOwner && (
                      <button
                        type="button"
                        onClick={() => handleDelete(ev.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                        title="Delete personal event"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
