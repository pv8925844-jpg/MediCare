import { useEffect, useMemo, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  DollarSign,
  LogOut,
  Plus,
  Stethoscope,
  Trash2,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";
import SafeImage from "../components/SafeImage";
import StatusBadge from "../components/StatusBadge";
import { getMinBookingDate } from "../utils/dateUtils";

const DEMO_DOCTORS = [
  { name: "Dr. Elena Vance", email: "elena.vance@medicare.com" },
  { name: "Dr. Marcus Chen", email: "marcus.chen@medicare.com" },
  { name: "Dr. Priya Nair", email: "priya.nair@medicare.com" },
];

export default function DoctorPanel() {
  const [doctor, setDoctor] = useState(() => {
    try {
      const saved = localStorage.getItem("medicare_doctor_profile");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState("appointments");
  const [appointments, setAppointments] = useState([]);
  const [loadingAppts, setLoadingAppts] = useState(false);

  const [newSlotDate, setNewSlotDate] = useState("");
  const [newSlotTimes, setNewSlotTimes] = useState(
    "09:30 AM, 11:00 AM, 02:30 PM"
  );
  const [savingSlots, setSavingSlots] = useState(false);

  const fetchDoctorWorkspace = async (docId) => {
    setLoadingAppts(true);
    try {
      const [docRes, apptRes] = await Promise.all([
        api.get(`/api/doctors/${docId}`),
        api.get("/api/appointments", { params: { doctorId: docId } }),
      ]);
      const freshDoc = docRes.data?.data;
      if (freshDoc) {
        setDoctor(freshDoc);
        localStorage.setItem(
          "medicare_doctor_profile",
          JSON.stringify(freshDoc)
        );
      }
      setAppointments(apptRes.data?.data || []);
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to load doctor dashboard"
      );
    } finally {
      setLoadingAppts(false);
    }
  };

  useEffect(() => {
    if (doctor?._id) {
      fetchDoctorWorkspace(doctor._id);
    }
  }, [doctor?._id]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoggingIn(true);
    try {
      const res = await api.post("/api/doctors/login", { email, password });
      const { token, doctor: docProfile } = res.data;
      localStorage.setItem("medicare_doctor_token", token);
      localStorage.setItem(
        "medicare_doctor_profile",
        JSON.stringify(docProfile)
      );
      setDoctor(docProfile);
      toast.success(`Welcome back, ${docProfile.name}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid credentials");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleAutofillDemo = (demoEmail) => {
    setEmail(demoEmail);
    setPassword("doctor123");
    toast.success("Demo credentials filled — click Sign In");
  };

  const handleLogout = () => {
    localStorage.removeItem("medicare_doctor_token");
    localStorage.removeItem("medicare_doctor_profile");
    setDoctor(null);
    setAppointments([]);
    toast.success("Logged out");
  };

  const handleStatusUpdate = async (apptId, status) => {
    try {
      await api.patch(`/api/appointments/${apptId}/status`, { status });
      toast.success(`Appointment marked as ${status}`);
      fetchDoctorWorkspace(doctor._id);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update status");
    }
  };

  const handleToggleAvailability = async () => {
    try {
      const res = await api.patch(`/api/doctors/${doctor._id}/availability`);
      const updated = res.data?.data;
      setDoctor(updated);
      localStorage.setItem("medicare_doctor_profile", JSON.stringify(updated));
      toast.success(
        `Status set to ${updated.availability ? "Available" : "Unavailable"}`
      );
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to toggle availability"
      );
    }
  };

  const minSlotDate = useMemo(() => getMinBookingDate(), []);

  const handleAddSlotDate = async (e) => {
    e.preventDefault();
    if (!newSlotDate || !newSlotTimes.trim()) {
      toast.error("Provide both a date and at least one time slot");
      return;
    }
    if (newSlotDate < minSlotDate) {
      toast.error(`Please select an upcoming date on or after ${minSlotDate}`);
      return;
    }

    const parsedTimes = newSlotTimes
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    if (parsedTimes.length === 0) {
      toast.error("Enter valid comma-separated times");
      return;
    }

    const existingSlots = [...(doctor.slots || [])];
    const existingIdx = existingSlots.findIndex((s) => s.date === newSlotDate);
    if (existingIdx >= 0) {
      const merged = Array.from(
        new Set([...existingSlots[existingIdx].times, ...parsedTimes])
      );
      existingSlots[existingIdx] = { date: newSlotDate, times: merged };
    } else {
      existingSlots.push({ date: newSlotDate, times: parsedTimes });
    }

    setSavingSlots(true);
    try {
      const res = await api.put(`/api/doctors/${doctor._id}`, {
        slots: existingSlots,
      });
      const updated = res.data?.data;
      setDoctor(updated);
      localStorage.setItem("medicare_doctor_profile", JSON.stringify(updated));
      setNewSlotDate("");
      toast.success("Schedule slots updated");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save slots");
    } finally {
      setSavingSlots(false);
    }
  };

  const handleRemoveTimeFromSlot = async (date, timeToRemove) => {
    const updatedSlots = (doctor.slots || [])
      .map((s) =>
        s.date === date
          ? { ...s, times: s.times.filter((t) => t !== timeToRemove) }
          : s
      )
      .filter((s) => s.times.length > 0);

    try {
      const res = await api.put(`/api/doctors/${doctor._id}`, {
        slots: updatedSlots,
      });
      const updated = res.data?.data;
      setDoctor(updated);
      localStorage.setItem("medicare_doctor_profile", JSON.stringify(updated));
      toast.success("Time slot removed");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to remove slot");
    }
  };

  const handleRemoveDateSlot = async (dateToRemove) => {
    const updatedSlots = (doctor.slots || []).filter(
      (s) => s.date !== dateToRemove
    );
    try {
      const res = await api.put(`/api/doctors/${doctor._id}`, {
        slots: updatedSlots,
      });
      const updated = res.data?.data;
      setDoctor(updated);
      localStorage.setItem("medicare_doctor_profile", JSON.stringify(updated));
      toast.success("Date slot removed");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to remove date slot");
    }
  };

  const stats = useMemo(() => {
    const total = appointments.length;
    const completed = appointments.filter(
      (a) => a.status === "completed"
    ).length;
    const cancelled = appointments.filter(
      (a) => a.status === "cancelled"
    ).length;
    const earnings = appointments
      .filter(
        (a) =>
          a.status !== "cancelled" &&
          (String(a.paymentStatus || "").toLowerCase() === "paid" ||
            a.status === "completed")
      )
      .reduce((sum, a) => sum + (a.fees || 0), 0);
    return { total, completed, cancelled, earnings };
  }, [appointments]);

  if (!doctor) {
    return (
      <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
            <Stethoscope className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-center text-2xl font-extrabold text-slate-900">
            Doctor Portal Login
          </h1>
          <p className="mt-1 text-center text-xs text-slate-500">
            Sign in to manage consultations, statuses, and availability slots.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Doctor Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="elena.vance@medicare.com"
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
            >
              {loggingIn ? "Signing In..." : "Sign In to Doctor Panel"}
            </button>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Demo Doctor Login (Password: doctor123)
            </p>
            <div className="mt-2.5 space-y-2">
              {DEMO_DOCTORS.map((d) => (
                <button
                  key={d.email}
                  type="button"
                  onClick={() => handleAutofillDemo(d.email)}
                  className="flex w-full items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2 text-left text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
                >
                  <span>{d.name}</span>
                  <span className="text-[11px] font-normal text-emerald-600">
                    Autofill
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <SafeImage
            src={doctor.image}
            alt={doctor.name}
            className="h-16 w-16 rounded-2xl object-cover"
          />
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-extrabold text-slate-900">
                {doctor.name}
              </h1>
              <StatusBadge
                status={doctor.availability ? "available" : "unavailable"}
                label={doctor.availability ? "Available" : "Unavailable"}
              />
            </div>
            <p className="text-sm font-medium text-emerald-600">
              {doctor.specialization} &bull; {doctor.qualification}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>

      {/* KPI Cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">
            Total Appointments
          </p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {stats.total}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Completed</p>
          <p className="mt-2 text-3xl font-extrabold text-emerald-600">
            {stats.completed}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Cancelled</p>
          <p className="mt-2 text-3xl font-extrabold text-rose-600">
            {stats.cancelled}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 shadow-sm">
          <p className="flex items-center gap-1 text-xs font-semibold text-emerald-700">
            <DollarSign className="h-3.5 w-3.5" />
            Total Earnings
          </p>
          <p className="mt-2 text-3xl font-extrabold text-emerald-800">
            ${stats.earnings}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 flex gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab("appointments")}
          className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
            activeTab === "appointments"
              ? "bg-emerald-600 text-white"
              : "bg-white text-slate-600 hover:bg-slate-100"
          }`}
        >
          Patient Appointments
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("slots")}
          className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
            activeTab === "slots"
              ? "bg-emerald-600 text-white"
              : "bg-white text-slate-600 hover:bg-slate-100"
          }`}
        >
          Profile &amp; Slots
        </button>
      </div>

      {activeTab === "appointments" ? (
        <div className="mt-6 space-y-4">
          {loadingAppts ? (
            <div className="h-40 animate-pulse rounded-2xl bg-slate-200" />
          ) : appointments.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              No appointments scheduled yet.
            </div>
          ) : (
            appointments.map((appt) => {
              const isFinal =
                appt.status === "completed" || appt.status === "cancelled";

              return (
                <div
                  key={appt._id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm md:flex-row md:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-base font-bold text-slate-900">
                        {appt.patientName}
                      </h3>
                      <StatusBadge status={appt.status} />
                      <StatusBadge
                        status={
                          String(appt.paymentStatus || "").toLowerCase() ===
                          "paid"
                            ? "paid"
                            : "pending"
                        }
                        label={`${appt.paymentMethod} - ${appt.paymentStatus}`}
                      />
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {appt.patientEmail} &bull; {appt.patientPhone}
                      {appt.patientAge ? ` • Age ${appt.patientAge}` : ""}
                      {appt.paymentId ? ` • Payment ID: ${appt.paymentId}` : ""}
                    </p>
                    <p className="mt-2 inline-flex items-center gap-2 text-xs font-semibold text-emerald-700">
                      <Calendar className="h-3.5 w-3.5" />
                      {appt.appointmentDate} at {appt.appointmentTime} &bull; $
                      {appt.fees}
                    </p>
                  </div>

                  {!isFinal && (
                    <div className="flex flex-wrap items-center gap-2">
                      {appt.status === "pending" && (
                        <button
                          type="button"
                          onClick={() =>
                            handleStatusUpdate(appt._id, "confirmed")
                          }
                          className="rounded-xl border border-teal-200 bg-teal-50 px-3.5 py-2 text-xs font-semibold text-teal-700 hover:bg-teal-100"
                        >
                          Confirm
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          handleStatusUpdate(appt._id, "completed")
                        }
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Complete
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleStatusUpdate(appt._id, "cancelled")
                        }
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      ) : (
        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          {/* Availability + Add Slot */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <h2 className="text-base font-bold text-slate-900">
                Booking Availability
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Toggle whether patients can currently book new slots with you.
              </p>
              <button
                type="button"
                onClick={handleToggleAvailability}
                className={`mt-4 w-full rounded-xl py-2.5 text-xs font-semibold transition ${
                  doctor.availability
                    ? "bg-emerald-600 text-white hover:bg-emerald-700"
                    : "bg-slate-200 text-slate-800 hover:bg-slate-300"
                }`}
              >
                {doctor.availability
                  ? "Currently Accepting Bookings (Click to Pause)"
                  : "Currently Unavailable (Click to Enable)"}
              </button>
            </div>

            <form
              onSubmit={handleAddSlotDate}
              className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm"
            >
              <h2 className="text-base font-bold text-slate-900">
                Add Date &amp; Time Slots
              </h2>
              <div className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    min={minSlotDate}
                    value={newSlotDate}
                    onChange={(e) => setNewSlotDate(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Time Slots (comma-separated)
                  </label>
                  <input
                    type="text"
                    required
                    value={newSlotTimes}
                    onChange={(e) => setNewSlotTimes(e.target.value)}
                    placeholder="09:30 AM, 11:00 AM, 02:30 PM"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingSlots}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  <Plus className="h-4 w-4" />
                  {savingSlots ? "Saving..." : "Add / Merge Slots"}
                </button>
              </div>
            </form>
          </div>

          {/* Current Slots */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-7">
            <h2 className="text-base font-bold text-slate-900">
              Published Schedule Slots
            </h2>
            {!doctor.slots || doctor.slots.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">
                No schedule slots published yet.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {doctor.slots.map((slot) => (
                  <div
                    key={slot.date}
                    className="rounded-2xl border border-slate-100 bg-slate-50 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-900">
                        {slot.date}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveDateSlot(slot.date)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove Date
                      </button>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {slot.times.map((t) => (
                        <span
                          key={t}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
                        >
                          {t}
                          <button
                            type="button"
                            onClick={() =>
                              handleRemoveTimeFromSlot(slot.date, t)
                            }
                            className="text-slate-400 hover:text-rose-600"
                            aria-label={`Remove ${t}`}
                          >
                            &times;
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
