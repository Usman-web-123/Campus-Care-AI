import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  Search,
  Trash2,
  Users,
  X
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

const STATUS_BADGES = {
  AVAILABLE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  BUSY: 'bg-amber-50 text-amber-700 border-amber-200',
  FULL: 'bg-rose-50 text-rose-700 border-rose-200',
  MAINTENANCE: 'bg-slate-100 text-slate-600 border-slate-200'
};

export default function CampusResourcesPage() {
  const { user } = useAuth();
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [bookingModalResource, setBookingModalResource] = useState(null);
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [modalError, setModalError] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const today = new Date().toISOString().slice(0, 10);
  const [slotForm, setSlotForm] = useState({
    date: today,
    startHour: '14:00',
    endHour: '15:00',
    purpose: 'Academic Study / Project Session'
  });

  function loadResources() {
    setLoading(true);
    api
      .get('/intelligence/resources', { params: { type: typeFilter, search } })
      .then((res) => setResources(res.data.resources || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadResources();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typeFilter, search]);

  function openBookModal(resource) {
    setBookingModalResource(resource);
    setModalError('');
    setError('');
    setMessage('');
  }

  async function handleBookSubmit(e) {
    e.preventDefault();
    if (!bookingModalResource) return;

    setSubmittingBooking(true);
    setModalError('');
    setError('');
    setMessage('');
    try {
      const startTime = new Date(`${slotForm.date}T${slotForm.startHour}:00`).toISOString();
      const endTime = new Date(`${slotForm.date}T${slotForm.endHour}:00`).toISOString();

      const res = await api.post(`/intelligence/resources/${bookingModalResource.id}/book`, {
        purpose: slotForm.purpose,
        startTime,
        endTime
      });

      setResources((prev) =>
        prev.map((r) => (r.id === bookingModalResource.id ? res.data.resource : r))
      );
      window.dispatchEvent(new Event('campuscare:notifications-updated'));
      setMessage(
        `Confirmed slot at ${bookingModalResource.name} (${slotForm.date} • ${slotForm.startHour} – ${slotForm.endHour}). Notifications scheduled for 30m, 15m, and 5m prior.`
      );
      setBookingModalResource(null);
    } catch (err) {
      setModalError(err.message);
      setError(err.message);
    } finally {
      setSubmittingBooking(false);
    }
  }

  async function handleCancelBooking(resourceId, bookingId) {
    setError('');
    setMessage('');
    try {
      const res = await api.delete(`/intelligence/resources/${resourceId}/bookings/${bookingId}`);
      setResources((prev) => prev.map((r) => (r.id === resourceId ? res.data.resource : r)));
      setMessage('Resource booking cancelled.');
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleStatusUpdate(resource, nextStatus) {
    try {
      const res = await api.patch(`/intelligence/resources/${resource.id}/status`, {
        status: nextStatus,
        occupiedCount:
          nextStatus === 'AVAILABLE' ? Math.floor(resource.capacity * 0.4) : resource.occupiedCount
      });
      setResources((prev) => prev.map((r) => (r.id === resource.id ? res.data.resource : r)));
    } catch (err) {
      setError(err.message);
    }
  }

  const allUserBookings = resources.flatMap((r) =>
    (r.userBookings || []).map((b) => ({
      ...b,
      resourceId: r.id,
      resourceName: r.name,
      building: r.building
    }))
  );

  return (
    <DashboardLayout
      title="Campus Resource Intelligence"
      subtitle="Live availability and conflict-checked slot booking for library spaces, labs, study pods, and seminar halls"
    >
      <div className="space-y-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search library, AI lab, seminar hall, building..."
              className="w-full rounded-xl border border-slate-200 pl-10 pr-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700"
          >
            <option value="ALL">All Spaces</option>
            <option value="LIBRARY">Library Halls</option>
            <option value="STUDY_POD">Study Pods</option>
            <option value="LAB">Laboratories</option>
            <option value="SEMINAR_HALL">Seminar Halls</option>
            <option value="SPORTS_FACILITY">Sports & Fitness</option>
          </select>
        </div>

        {message && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-semibold text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {message}
          </div>
        )}
        {error && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-semibold text-rose-700 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        {allUserBookings.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-navy-900">
              <Calendar className="w-4 h-4 text-emerald-600" />
              <h2 className="text-sm font-bold">My Active Resource Bookings ({allUserBookings.length})</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {allUserBookings.map((b) => (
                <div
                  key={b.id}
                  className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 flex items-start justify-between gap-2 text-xs"
                >
                  <div>
                    <p className="font-bold text-navy-900">{b.resourceName}</p>
                    <p className="text-emerald-700 font-semibold mt-0.5">{b.timeSlot}</p>
                    <p className="text-slate-500 mt-0.5">{b.purpose}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCancelBooking(b.resourceId, b.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                    title="Cancel booking"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {loading ? (
          <div className="p-12 flex items-center justify-center gap-2 text-sm text-slate-400">
            <Loader2 className="w-5 h-5 animate-spin" />
            Checking live campus resource availability...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {resources.map((r) => (
              <div
                key={r.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      {r.type.replace('_', ' ')}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                        STATUS_BADGES[r.status] || STATUS_BADGES.AVAILABLE
                      }`}
                    >
                      {r.status}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-navy-900">{r.name}</h3>
                    <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5" />
                      {r.building} • {r.floor}
                    </p>
                  </div>

                  {/* Live Occupancy Bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                        <Users className="w-3.5 h-3.5 text-emerald-600" />
                        {r.availableSeats} / {r.capacity} open
                      </span>
                      <span className="text-slate-500">{r.occupancyPct}% full</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          r.status === 'FULL'
                            ? 'bg-rose-500'
                            : r.status === 'BUSY'
                              ? 'bg-amber-500'
                              : r.status === 'MAINTENANCE'
                                ? 'bg-slate-400'
                                : 'bg-emerald-500'
                        }`}
                        style={{ width: `${r.occupancyPct}%` }}
                      />
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    {r.openHours} • <strong className="text-navy-900">{r.nextAvailableSlot}</strong>
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {(r.amenities || []).map((a) => (
                      <span key={a} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px]">
                        {a}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <button
                    type="button"
                    disabled={r.status === 'FULL' || r.status === 'MAINTENANCE'}
                    onClick={() => openBookModal(r)}
                    className="w-full py-2 px-4 rounded-xl bg-navy-900 hover:bg-navy-800 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-semibold transition-colors"
                  >
                    Reserve Seat / Slot
                  </button>

                  {(user?.role === 'staff' || user?.role === 'admin') && (
                    <div className="flex gap-1.5">
                      {['AVAILABLE', 'MAINTENANCE'].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => handleStatusUpdate(r, st)}
                          className="flex-1 py-1 rounded-lg border border-slate-200 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                        >
                          Set {st}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Slot Selection Modal */}
      {bookingModalResource && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-xl relative">
            <button
              type="button"
              onClick={() => setBookingModalResource(null)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-lg font-bold text-navy-900">Reserve Resource Slot</h3>
            <p className="text-xs text-slate-500 mt-0.5">{bookingModalResource.name}</p>

            {modalError && (
              <div className="mt-4 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-semibold text-rose-700 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleBookSubmit} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Date</label>
                <input
                  type="date"
                  required
                  value={slotForm.date}
                  onChange={(e) => setSlotForm({ ...slotForm, date: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Start Time</label>
                  <input
                    type="time"
                    required
                    value={slotForm.startHour}
                    onChange={(e) => setSlotForm({ ...slotForm, startHour: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">End Time</label>
                  <input
                    type="time"
                    required
                    value={slotForm.endHour}
                    onChange={(e) => setSlotForm({ ...slotForm, endHour: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Purpose</label>
                <input
                  type="text"
                  required
                  value={slotForm.purpose}
                  onChange={(e) => setSlotForm({ ...slotForm, purpose: e.target.value })}
                  placeholder="e.g. Exam Prep, Group Project"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="pt-2 flex gap-2.5">
                <button
                  type="submit"
                  disabled={submittingBooking}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white text-xs sm:text-sm font-semibold shadow-sm"
                >
                  {submittingBooking ? 'Checking Availability...' : 'Confirm Slot Booking'}
                </button>
                <button
                  type="button"
                  onClick={() => setBookingModalResource(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
