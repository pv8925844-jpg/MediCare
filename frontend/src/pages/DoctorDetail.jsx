import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  Star,
  Users,
  Wallet,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";
import SafeImage from "../components/SafeImage";
import StatusBadge from "../components/StatusBadge";
import { processRazorpayPayment } from "../utils/razorpay";
import {
  formatShortDateLabel,
  getUpcomingSlots,
} from "../utils/dateUtils";

export default function DoctorDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState(null);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [paymentStep, setPaymentStep] = useState("");
  const [patientForm, setPatientForm] = useState({
    patientName: "",
    patientEmail: "",
    patientPhone: "",
    patientAge: "",
    patientGender: "Female",
  });

  useEffect(() => {
    const fetchDoctorAndBookings = async () => {
      setLoading(true);
      try {
        const [docRes, apptRes] = await Promise.all([
          api.get(`/api/doctors/${id}`),
          api.get("/api/appointments", { params: { doctorId: id } }),
        ]);

        const docData = docRes.data?.data;
        setDoctor(docData);
        const upcoming = getUpcomingSlots(docData?.slots, 10);
        if (upcoming.length > 0) {
          setSelectedDate(upcoming[0].date);
        }

        const activeBookings = (apptRes.data?.data || []).filter(
          (a) => a.status !== "cancelled"
        );
        setBookedSlots(
          activeBookings.map((a) => `${a.appointmentDate}|${a.appointmentTime}`)
        );
      } catch (err) {
        toast.error(
          err.response?.data?.message || "Failed to load doctor details"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDoctorAndBookings();
  }, [id]);

  const upcomingSlots = useMemo(
    () => getUpcomingSlots(doctor?.slots, 10),
    [doctor?.slots]
  );

  const availableTimesForDate = useMemo(() => {
    if (!selectedDate) return [];
    const found = upcomingSlots.find((s) => s.date === selectedDate);
    return found?.times || [];
  }, [upcomingSlots, selectedDate]);

  const handleBook = async (e) => {
    e.preventDefault();
    if (!doctor?.availability) {
      toast.error("This doctor is currently unavailable for appointments.");
      return;
    }
    if (!selectedDate || !selectedTime) {
      toast.error("Please select an appointment date and time slot.");
      return;
    }

    setSubmitting(true);
    try {
      let paymentDetails = {
        paymentMethod: "Cash",
        paymentStatus: "Pending",
        paymentId: "",
      };

      if (paymentMethod === "Online") {
        setPaymentStep("Opening Razorpay checkout...");
        const { paymentId } = await processRazorpayPayment({
          amount: doctor.fees,
          description: `Consultation with ${doctor.name}`,
          patientName: patientForm.patientName,
          patientEmail: patientForm.patientEmail,
          patientPhone: patientForm.patientPhone,
        });

        paymentDetails = {
          paymentMethod: "Online",
          paymentStatus: "Paid",
          paymentId,
        };
      }

      setPaymentStep("Saving appointment...");
      const res = await api.post("/api/appointments", {
        bookingType: "doctor",
        doctorId: doctor._id,
        itemName: doctor.name,
        itemSpecializationOrCategory: doctor.specialization,
        fees: doctor.fees,
        ...patientForm,
        patientAge: patientForm.patientAge
          ? Number(patientForm.patientAge)
          : undefined,
        appointmentDate: selectedDate,
        appointmentTime: selectedTime,
        ...paymentDetails,
      });

      toast.success(
        paymentDetails.paymentId
          ? `Payment verified & appointment booked! (${paymentDetails.paymentId})`
          : "Appointment booked successfully!"
      );
      navigate("/appointments", {
        state: { recentBooking: res.data?.data },
      });
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          err.message ||
          "Failed to book appointment"
      );
    } finally {
      setSubmitting(false);
      setPaymentStep("");
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-3xl bg-slate-200" />
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Doctor Not Found</h1>
        <Link
          to="/doctors"
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-600"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Doctors
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/doctors"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Doctors Directory
      </Link>

      {/* Doctor Profile Card */}
      <div className="mt-6 grid gap-8 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm md:grid-cols-3 sm:p-8">
        <div className="overflow-hidden rounded-2xl bg-emerald-50">
          <SafeImage
            src={doctor.image}
            alt={doctor.name}
            fallbackText={doctor.specialization}
            className="h-72 w-full object-cover md:h-full"
          />
        </div>

        <div className="flex flex-col justify-between md:col-span-2">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700">
                {doctor.specialization}
              </span>
              <StatusBadge
                status={doctor.availability ? "available" : "unavailable"}
                label={
                  doctor.availability
                    ? "Accepting Appointments"
                    : "Currently Unavailable"
                }
              />
            </div>

            <h1 className="mt-3 text-3xl font-extrabold text-slate-900">
              {doctor.name}
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-600">
              {doctor.qualification}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-slate-600">
              <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {doctor.rating || 4.8} Rating
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-4 w-4 text-emerald-600" />
                {doctor.location || "MediCare Main Campus"}
              </span>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-slate-600">
              {doctor.about ||
                "Experienced specialist dedicated to patient-centered clinical care and evidence-based diagnostics."}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-slate-100 pt-6 sm:grid-cols-4">
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="flex items-center gap-1 text-xs text-slate-500">
                <Award className="h-3.5 w-3.5 text-emerald-600" />
                Experience
              </p>
              <p className="mt-1 text-base font-bold text-slate-900">
                {doctor.experience} Years
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="flex items-center gap-1 text-xs text-slate-500">
                <Users className="h-3.5 w-3.5 text-emerald-600" />
                Patients
              </p>
              <p className="mt-1 text-base font-bold text-slate-900">
                {doctor.patientsCount || 100}+
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="flex items-center gap-1 text-xs text-slate-500">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                Success Rate
              </p>
              <p className="mt-1 text-base font-bold text-slate-900">
                {doctor.successRate || 98}%
              </p>
            </div>
            <div className="rounded-xl bg-emerald-50 p-3">
              <p className="text-xs font-medium text-emerald-700">
                Consultation Fee
              </p>
              <p className="mt-1 text-lg font-extrabold text-emerald-800">
                ${doctor.fees}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Section */}
      <form
        onSubmit={handleBook}
        className="mt-8 grid gap-8 lg:grid-cols-12"
      >
        {/* Left: Slot Selection */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-5 sm:p-7">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <Calendar className="h-5 w-5 text-emerald-600" />
            Select Date &amp; Time Slot
          </h2>

          {upcomingSlots.length === 0 ? (
            <div className="mt-5 rounded-2xl bg-slate-50 p-5 text-sm text-slate-500">
              No appointment slots have been published for this doctor yet.
            </div>
          ) : (
            <>
              <div className="mt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Available Dates
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {upcomingSlots.map((slot) => (
                    <button
                      key={slot.date}
                      type="button"
                      onClick={() => {
                        setSelectedDate(slot.date);
                        setSelectedTime("");
                      }}
                      className={`rounded-xl border px-3.5 py-2 text-left text-xs font-semibold transition ${
                        selectedDate === slot.date
                          ? "border-emerald-600 bg-emerald-600 text-white shadow-sm"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-300"
                      }`}
                    >
                      <span className="block">{formatShortDateLabel(slot.date)}</span>
                      <span
                        className={`text-[10px] font-normal ${
                          selectedDate === slot.date
                            ? "text-emerald-100"
                            : "text-slate-400"
                        }`}
                      >
                        {slot.date}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <Clock className="h-3.5 w-3.5" />
                  Time Slots
                </p>
                <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {availableTimesForDate.map((time) => {
                    const isBooked = bookedSlots.includes(
                      `${selectedDate}|${time}`
                    );
                    const isSelected = selectedTime === time;

                    return (
                      <button
                        key={time}
                        type="button"
                        disabled={isBooked}
                        onClick={() => setSelectedTime(time)}
                        className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                          isBooked
                            ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 line-through"
                            : isSelected
                            ? "border-emerald-600 bg-emerald-600 text-white shadow-sm"
                            : "border-slate-200 bg-white text-slate-700 hover:border-emerald-400 hover:bg-emerald-50"
                        }`}
                      >
                        {time}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Right: Patient Form & Payment */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-7 sm:p-7">
          <h2 className="text-lg font-bold text-slate-900">
            Patient Information &amp; Payment
          </h2>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                Patient Full Name *
              </label>
              <input
                type="text"
                required
                value={patientForm.patientName}
                onChange={(e) =>
                  setPatientForm({ ...patientForm, patientName: e.target.value })
                }
                placeholder="e.g. Liam Carter"
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={patientForm.patientEmail}
                onChange={(e) =>
                  setPatientForm({
                    ...patientForm,
                    patientEmail: e.target.value,
                  })
                }
                placeholder="patient@example.com"
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Phone Number *
              </label>
              <input
                type="tel"
                required
                value={patientForm.patientPhone}
                onChange={(e) =>
                  setPatientForm({
                    ...patientForm,
                    patientPhone: e.target.value,
                  })
                }
                placeholder="+1 (555) 123-4567"
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Age
              </label>
              <input
                type="number"
                min="0"
                max="120"
                value={patientForm.patientAge}
                onChange={(e) =>
                  setPatientForm({ ...patientForm, patientAge: e.target.value })
                }
                placeholder="32"
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Gender
              </label>
              <select
                value={patientForm.patientGender}
                onChange={(e) =>
                  setPatientForm({
                    ...patientForm,
                    patientGender: e.target.value,
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>
          </div>

          <div className="mt-6">
            <p className="text-xs font-semibold text-slate-700">
              Payment Method
            </p>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPaymentMethod("Cash")}
                className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition ${
                  paymentMethod === "Cash"
                    ? "border-emerald-600 bg-emerald-50"
                    : "border-slate-200 hover:border-emerald-200"
                }`}
              >
                <Wallet className="h-5 w-5 text-emerald-600" />
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    Pay at Clinic
                  </p>
                  <p className="text-xs text-slate-500">
                    Pay cash upon arrival (Pending)
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod("Online")}
                className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition ${
                  paymentMethod === "Online"
                    ? "border-emerald-600 bg-emerald-50"
                    : "border-slate-200 hover:border-emerald-200"
                }`}
              >
                <CreditCard className="h-5 w-5 text-emerald-600" />
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    Pay Online
                  </p>
                  <p className="text-xs text-slate-500">
                    Razorpay instant verification &amp; receipt
                  </p>
                </div>
              </button>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
            <div>
              <p className="text-xs text-slate-500">Selected Slot</p>
              <p className="text-sm font-bold text-slate-900">
                {selectedDate && selectedTime
                  ? `${selectedDate} at ${selectedTime}`
                  : "None selected"}
              </p>
            </div>
            <button
              type="submit"
              disabled={submitting || !doctor.availability}
              className="rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting
                ? paymentStep || "Confirming..."
                : paymentMethod === "Online"
                ? `Pay & Book (₹${doctor.fees})`
                : `Confirm Booking ($${doctor.fees})`}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
