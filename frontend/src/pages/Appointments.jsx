import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  Calendar,
  CalendarClock,
  CheckCircle2,
  Clock,
  FlaskConical,
  Mail,
  Search,
  Stethoscope,
  X,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";
import StatusBadge from "../components/StatusBadge";
import {
  formatShortDateLabel,
  generateUpcomingDates,
  getMinBookingDate,
} from "../utils/dateUtils";

const STATUS_TABS = ["all", "pending", "confirmed", "completed", "cancelled"];
const QUICK_TIMES = [
  "09:00 AM",
  "10:30 AM",
  "12:00 PM",
  "02:30 PM",
  "04:00 PM",
  "05:30 PM",
];

export default function Appointments() {
  const location = useLocation();
  const [recentBooking, setRecentBooking] = useState(
    location.state?.recentBooking || null
  );
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [emailInput, setEmailInput] = useState("");
  const [activeEmail, setActiveEmail] = useState("");
  const [showAllBookings, setShowAllBookings] = useState(true);
  const [statusTab, setStatusTab] = useState("all");

  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");
  const [actionLoadingId, setActionLoadingId] = useState("");

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const params = {};
      if (!showAllBookings && activeEmail.trim()) {
        params.email = activeEmail.trim();
      }
      if (statusTab !== "all") {
        params.status = statusTab;
      }

      const res = await api.get("/api/appointments", { params });
      setAppointments(res.data?.data || []);
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to fetch appointments"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [showAllBookings, activeEmail, statusTab]);

  const handleEmailSearch = (e) => {
    e.preventDefault();
    if (!emailInput.trim()) {
      setShowAllBookings(true);
      setActiveEmail("");
      return;
    }
    setActiveEmail(emailInput.trim());
    setShowAllBookings(false);
  };

  const handleShowAllToggle = () => {
    setShowAllBookings(true);
    setActiveEmail("");
    setEmailInput("");
  };

  const handleCancel = async (id) => {
    setActionLoadingId(id);
    try {
      await api.patch(`/api/appointments/${id}/status`, {
        status: "cancelled",
      });
      toast.success("Appointment cancelled");
      fetchAppointments();
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to cancel appointment"
      );
    } finally {
      setActionLoadingId("");
    }
  };

  const minRescheduleDate = useMemo(() => getMinBookingDate(), []);
  const quickUpcomingDates = useMemo(() => generateUpcomingDates(6), []);

  const openRescheduleModal = (appt) => {
    setRescheduleTarget(appt);
    setNewDate(
      appt.appointmentDate && appt.appointmentDate >= minRescheduleDate
        ? appt.appointmentDate
        : minRescheduleDate
    );
    setNewTime(appt.appointmentTime);
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    if (!rescheduleTarget || !newDate || !newTime) {
      toast.error("Please choose both date and time");
      return;
    }
    if (newDate < minRescheduleDate) {
      toast.error(`Please select a date on or after ${minRescheduleDate}`);
      return;
    }

    setActionLoadingId(rescheduleTarget._id);
    try {
      await api.patch(`/api/appointments/${rescheduleTarget._id}/reschedule`, {
        appointmentDate: newDate,
        appointmentTime: newTime,
      });
      toast.success("Appointment rescheduled successfully");
      setRescheduleTarget(null);
      fetchAppointments();
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to reschedule appointment"
      );
    } finally {
      setActionLoadingId("");
    }
  };

  const doctorAppointments = useMemo(
    () => appointments.filter((a) => a.bookingType === "doctor"),
    [appointments]
  );

  const serviceAppointments = useMemo(
    () => appointments.filter((a) => a.bookingType === "service"),
    [appointments]
  );

  const renderAppointmentCard = (appt) => {
    const isFinal =
      appt.status === "completed" || appt.status === "cancelled";
    const isDoctor = appt.bookingType === "doctor";

    return (
      <div
        key={appt._id}
        className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:border-emerald-200"
      >
        <div>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                isDoctor
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-teal-50 text-teal-700"
              }`}
            >
              {isDoctor ? (
                <Stethoscope className="h-3.5 w-3.5" />
              ) : (
                <FlaskConical className="h-3.5 w-3.5" />
              )}
              {isDoctor ? "Doctor Consultation" : "Diagnostic Service"}
            </span>
            <StatusBadge status={appt.status} />
          </div>

          <h3 className="mt-3 text-lg font-bold text-slate-900">
            {appt.itemName}
          </h3>
          <p className="text-xs font-medium text-emerald-600">
            {appt.itemSpecializationOrCategory ||
              (isDoctor ? "Specialist Consultation" : "Medical Service")}
          </p>

          <div className="mt-4 space-y-2 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-medium text-slate-700">
                <Calendar className="h-3.5 w-3.5 text-emerald-600" />
                {appt.appointmentDate}
              </span>
              <span className="flex items-center gap-1.5 font-medium text-slate-700">
                <Clock className="h-3.5 w-3.5 text-emerald-600" />
                {appt.appointmentTime}
              </span>
            </div>
            <div className="border-t border-slate-200/70 pt-2">
              <p>
                <span className="font-semibold text-slate-800">Patient:</span>{" "}
                {appt.patientName}
              </p>
              <p className="mt-0.5 truncate">
                <span className="font-semibold text-slate-800">Email:</span>{" "}
                {appt.patientEmail}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-extrabold text-slate-900">
                ${appt.fees}
              </span>
              <StatusBadge
                status={
                  String(appt.paymentStatus || "").toLowerCase() === "paid"
                    ? "paid"
                    : "pending"
                }
                label={
                  String(appt.paymentStatus || "").toLowerCase() === "paid"
                    ? "Paid"
                    : `Pending (${appt.paymentMethod})`
                }
              />
            </div>
            {appt.paymentId && (
              <p className="mt-1 font-mono text-[11px] text-slate-500">
                Payment ID: {appt.paymentId}
              </p>
            )}
          </div>

          {!isFinal && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={actionLoadingId === appt._id}
                onClick={() => openRescheduleModal(appt)}
                className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50"
              >
                <CalendarClock className="h-3.5 w-3.5" />
                Reschedule
              </button>
              <button
                type="button"
                disabled={actionLoadingId === appt._id}
                onClick={() => handleCancel(appt._id)}
                className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
              >
                <XCircle className="h-3.5 w-3.5" />
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {recentBooking && (
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-900 shadow-sm">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div>
              <h2 className="text-sm font-bold">
                Appointment Confirmed: {recentBooking.itemName}
              </h2>
              <p className="mt-1 text-xs text-emerald-800">
                Scheduled for {recentBooking.appointmentDate} at{" "}
                {recentBooking.appointmentTime} &bull; Payment:{" "}
                <strong className="capitalize">
                  {recentBooking.paymentStatus}
                </strong>{" "}
                ({recentBooking.paymentMethod})
                {recentBooking.paymentId && (
                  <>
                    {" "}
                    &bull; Payment ID:{" "}
                    <span className="font-mono font-semibold">
                      {recentBooking.paymentId}
                    </span>
                  </>
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setRecentBooking(null)}
            className="rounded-lg p-1 text-emerald-700 hover:bg-emerald-100"
            aria-label="Dismiss confirmation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="flex flex-col justify-between gap-6 rounded-3xl bg-white p-6 shadow-sm border border-slate-200/80 md:flex-row md:items-center sm:p-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
            Patient Booking Hub
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900">
            Appointments &amp; Schedules
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            View, reschedule, or cancel your doctor consultations and diagnostic
            appointments.
          </p>
        </div>

        <form
          onSubmit={handleEmailSearch}
          className="flex flex-wrap items-center gap-2"
        >
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="Filter by patient email..."
              className="w-60 rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
          >
            <Search className="h-3.5 w-3.5" />
            Filter
          </button>
          <button
            type="button"
            onClick={handleShowAllToggle}
            className={`rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
              showAllBookings
                ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                : "border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            All Bookings
          </button>
        </form>
      </div>

      {/* Status Tabs */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusTab(tab)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold capitalize transition ${
              statusTab === tab
                ? "bg-emerald-600 text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {tab}
          </button>
        ))}
        {!showAllBookings && activeEmail && (
          <span className="ml-auto text-xs font-medium text-slate-500">
            Showing results for{" "}
            <strong className="text-slate-800">{activeEmail}</strong>
          </span>
        )}
      </div>

      {loading ? (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-64 animate-pulse rounded-2xl bg-slate-200"
            />
          ))}
        </div>
      ) : appointments.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-700">
            No appointments found
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Try switching to &ldquo;All Bookings&rdquo; or selecting another
            status filter.
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          {doctorAppointments.length > 0 && (
            <section>
              <div className="flex items-center gap-2">
                <Stethoscope className="h-5 w-5 text-emerald-600" />
                <h2 className="text-xl font-bold text-slate-900">
                  Doctor Consultations ({doctorAppointments.length})
                </h2>
              </div>
              <div className="mt-4 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {doctorAppointments.map(renderAppointmentCard)}
              </div>
            </section>
          )}

          {serviceAppointments.length > 0 && (
            <section>
              <div className="flex items-center gap-2">
                <FlaskConical className="h-5 w-5 text-teal-600" />
                <h2 className="text-xl font-bold text-slate-900">
                  Diagnostic &amp; Medical Services (
                  {serviceAppointments.length})
                </h2>
              </div>
              <div className="mt-4 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {serviceAppointments.map(renderAppointmentCard)}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                Reschedule Appointment
              </h3>
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {rescheduleTarget.itemName} &mdash; Current:{" "}
              {rescheduleTarget.appointmentDate} at{" "}
              {rescheduleTarget.appointmentTime}
            </p>

            <form onSubmit={handleRescheduleSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  New Date
                </label>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {quickUpcomingDates.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setNewDate(d)}
                      className={`rounded-xl border px-2 py-1.5 text-xs font-semibold transition ${
                        newDate === d
                          ? "border-emerald-600 bg-emerald-600 text-white"
                          : "border-slate-200 text-slate-700 hover:border-emerald-300"
                      }`}
                    >
                      {formatShortDateLabel(d)}
                    </button>
                  ))}
                </div>
                <input
                  type="date"
                  required
                  min={minRescheduleDate}
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="mt-2.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  New Time Slot
                </label>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {QUICK_TIMES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setNewTime(t)}
                      className={`rounded-xl border px-2 py-2 text-xs font-semibold transition ${
                        newTime === t
                          ? "border-emerald-600 bg-emerald-600 text-white"
                          : "border-slate-200 text-slate-700 hover:border-emerald-300"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  required
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  placeholder="Or type custom time e.g. 03:00 PM"
                  className="mt-2.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setRescheduleTarget(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoadingId === rescheduleTarget._id}
                  className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  Save New Slot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
