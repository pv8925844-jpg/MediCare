import { useEffect, useMemo, useState } from "react";
import {
  CalendarCheck,
  CheckCircle2,
  DollarSign,
  FlaskConical,
  Plus,
  ShieldCheck,
  Stethoscope,
  Trash2,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";
import SafeImage from "../components/SafeImage";
import StatusBadge from "../components/StatusBadge";

const getUpcomingDefaultSlots = () => {
  const mkDate = (days) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().split("T")[0];
  };
  return [
    { date: mkDate(1), times: ["09:30 AM", "11:00 AM", "02:30 PM", "04:00 PM"] },
    { date: mkDate(2), times: ["10:00 AM", "12:00 PM", "03:00 PM"] },
  ];
};

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState("doctors");
  const [doctors, setDoctors] = useState([]);
  const [services, setServices] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [doctorForm, setDoctorForm] = useState({
    name: "",
    specialization: "",
    qualification: "",
    experience: "",
    location: "MediCare Main Campus",
    fees: "",
    email: "",
    password: "",
    image: "",
    about: "",
  });

  const [serviceForm, setServiceForm] = useState({
    name: "",
    shortDescription: "",
    about: "",
    price: "",
    image: "",
    instructionsText: "",
  });

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [docRes, svcRes, apptRes] = await Promise.all([
        api.get("/api/doctors"),
        api.get("/api/services"),
        api.get("/api/appointments"),
      ]);
      setDoctors(docRes.data?.data || []);
      setServices(svcRes.data?.data || []);
      setAppointments(apptRes.data?.data || []);
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to load hospital admin data"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const kpis = useMemo(() => {
    const totalRevenue = appointments
      .filter(
        (a) =>
          a.status !== "cancelled" &&
          (String(a.paymentStatus || "").toLowerCase() === "paid" ||
            a.status === "completed")
      )
      .reduce((sum, a) => sum + (a.fees || 0), 0);
    const completed = appointments.filter(
      (a) => a.status === "completed"
    ).length;
    const cancelled = appointments.filter(
      (a) => a.status === "cancelled"
    ).length;
    return {
      totalDoctors: doctors.length,
      totalServices: services.length,
      totalAppointments: appointments.length,
      totalRevenue,
      completed,
      cancelled,
    };
  }, [doctors, services, appointments]);

  const handleAddDoctor = async (e) => {
    e.preventDefault();
    try {
      await api.post("/api/doctors", {
        ...doctorForm,
        experience: Number(doctorForm.experience) || 0,
        fees: Number(doctorForm.fees),
        slots: getUpcomingDefaultSlots(),
      });
      toast.success("Doctor added successfully");
      setDoctorForm({
        name: "",
        specialization: "",
        qualification: "",
        experience: "",
        location: "MediCare Main Campus",
        fees: "",
        email: "",
        password: "",
        image: "",
        about: "",
      });
      fetchAllData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add doctor");
    }
  };

  const handleToggleDoctorAvailability = async (id) => {
    try {
      await api.patch(`/api/doctors/${id}/availability`);
      toast.success("Doctor availability updated");
      fetchAllData();
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to update availability"
      );
    }
  };

  const handleDeleteDoctor = async (id) => {
    try {
      await api.delete(`/api/doctors/${id}`);
      toast.success("Doctor deleted");
      fetchAllData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete doctor");
    }
  };

  const handleAddService = async (e) => {
    e.preventDefault();
    try {
      const instructions = serviceForm.instructionsText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

      await api.post("/api/services", {
        name: serviceForm.name,
        shortDescription: serviceForm.shortDescription,
        about: serviceForm.about,
        price: Number(serviceForm.price),
        image: serviceForm.image,
        instructions,
        slots: getUpcomingDefaultSlots(),
      });
      toast.success("Service added successfully");
      setServiceForm({
        name: "",
        shortDescription: "",
        about: "",
        price: "",
        image: "",
        instructionsText: "",
      });
      fetchAllData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add service");
    }
  };

  const handleDeleteService = async (id) => {
    try {
      await api.delete(`/api/services/${id}`);
      toast.success("Service deleted");
      fetchAllData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete service");
    }
  };

  const handleAppointmentStatus = async (id, status) => {
    try {
      await api.patch(`/api/appointments/${id}/status`, { status });
      toast.success(`Appointment marked as ${status}`);
      fetchAllData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update status");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 to-emerald-900 px-6 py-8 text-white shadow-sm sm:px-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-emerald-200">
          <ShieldCheck className="h-3.5 w-3.5" />
          Hospital Administration
        </span>
        <h1 className="mt-2 text-3xl font-extrabold">
          MediCare Operations Dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-300">
          Manage physicians, diagnostic packages, and hospital-wide patient
          appointments.
        </p>
      </div>

      {/* KPIs */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <Stethoscope className="h-4 w-4 text-emerald-600" />
            Total Doctors
          </p>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {kpis.totalDoctors}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <FlaskConical className="h-4 w-4 text-teal-600" />
            Total Services
          </p>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {kpis.totalServices}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <CalendarCheck className="h-4 w-4 text-emerald-600" />
            Appointments
          </p>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {kpis.totalAppointments}
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 shadow-sm">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
            <DollarSign className="h-4 w-4" />
            Total Revenue
          </p>
          <p className="mt-2 text-2xl font-extrabold text-emerald-800">
            ${kpis.totalRevenue}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">
            Completed / Cancelled
          </p>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            <span className="text-emerald-600">{kpis.completed}</span>
            <span className="mx-1.5 text-slate-300">/</span>
            <span className="text-rose-600">{kpis.cancelled}</span>
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab("doctors")}
          className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
            activeTab === "doctors"
              ? "bg-emerald-600 text-white"
              : "bg-white text-slate-600 hover:bg-slate-100"
          }`}
        >
          Manage Doctors
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("services")}
          className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
            activeTab === "services"
              ? "bg-emerald-600 text-white"
              : "bg-white text-slate-600 hover:bg-slate-100"
          }`}
        >
          Manage Services
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("appointments")}
          className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
            activeTab === "appointments"
              ? "bg-emerald-600 text-white"
              : "bg-white text-slate-600 hover:bg-slate-100"
          }`}
        >
          All Appointments
        </button>
      </div>

      {loading ? (
        <div className="mt-6 h-64 animate-pulse rounded-2xl bg-slate-200" />
      ) : activeTab === "doctors" ? (
        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          {/* Add Doctor Form */}
          <form
            onSubmit={handleAddDoctor}
            className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-5"
          >
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Plus className="h-5 w-5 text-emerald-600" />
              Add New Doctor
            </h2>

            <div className="mt-4 space-y-3">
              <input
                type="text"
                required
                placeholder="Full Name (e.g. Dr. Hannah Lee)"
                value={doctorForm.name}
                onChange={(e) =>
                  setDoctorForm({ ...doctorForm, name: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Specialization"
                  value={doctorForm.specialization}
                  onChange={(e) =>
                    setDoctorForm({
                      ...doctorForm,
                      specialization: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
                />
                <input
                  type="text"
                  required
                  placeholder="Qualification (MD...)"
                  value={doctorForm.qualification}
                  onChange={(e) =>
                    setDoctorForm({
                      ...doctorForm,
                      qualification: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  placeholder="Experience (yrs)"
                  value={doctorForm.experience}
                  onChange={(e) =>
                    setDoctorForm({ ...doctorForm, experience: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
                />
                <input
                  type="number"
                  required
                  placeholder="Fees ($)"
                  value={doctorForm.fees}
                  onChange={(e) =>
                    setDoctorForm({ ...doctorForm, fees: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
                />
              </div>
              <input
                type="text"
                placeholder="Wing / Location"
                value={doctorForm.location}
                onChange={(e) =>
                  setDoctorForm({ ...doctorForm, location: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="email"
                  required
                  placeholder="Login Email"
                  value={doctorForm.email}
                  onChange={(e) =>
                    setDoctorForm({ ...doctorForm, email: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
                />
                <input
                  type="password"
                  required
                  placeholder="Login Password"
                  value={doctorForm.password}
                  onChange={(e) =>
                    setDoctorForm({ ...doctorForm, password: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
                />
              </div>
              <input
                type="url"
                placeholder="Profile Image URL (optional)"
                value={doctorForm.image}
                onChange={(e) =>
                  setDoctorForm({ ...doctorForm, image: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
              <textarea
                rows={3}
                placeholder="Short Bio / About"
                value={doctorForm.about}
                onChange={(e) =>
                  setDoctorForm({ ...doctorForm, about: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                Create Doctor Profile
              </button>
            </div>
          </form>

          {/* Doctors List */}
          <div className="space-y-4 lg:col-span-7">
            {doctors.map((doc) => (
              <div
                key={doc._id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"
              >
                <div className="flex items-center gap-3.5">
                  <SafeImage
                    src={doc.image}
                    alt={doc.name}
                    className="h-14 w-14 rounded-xl object-cover"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">
                        {doc.name}
                      </h3>
                      <StatusBadge
                        status={doc.availability ? "available" : "unavailable"}
                        label={doc.availability ? "Available" : "Unavailable"}
                      />
                    </div>
                    <p className="text-xs font-medium text-emerald-600">
                      {doc.specialization} &bull; ${doc.fees}
                    </p>
                    <p className="text-[11px] text-slate-400">{doc.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleDoctorAvailability(doc._id)}
                    className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                  >
                    Toggle Availability
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteDoctor(doc._id)}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : activeTab === "services" ? (
        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          {/* Add Service Form */}
          <form
            onSubmit={handleAddService}
            className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-5"
          >
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Plus className="h-5 w-5 text-emerald-600" />
              Add New Service
            </h2>

            <div className="mt-4 space-y-3">
              <input
                type="text"
                required
                placeholder="Service Name"
                value={serviceForm.name}
                onChange={(e) =>
                  setServiceForm({ ...serviceForm, name: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
              <input
                type="text"
                required
                placeholder="Short Description"
                value={serviceForm.shortDescription}
                onChange={(e) =>
                  setServiceForm({
                    ...serviceForm,
                    shortDescription: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
              <input
                type="number"
                required
                placeholder="Price ($)"
                value={serviceForm.price}
                onChange={(e) =>
                  setServiceForm({ ...serviceForm, price: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
              <input
                type="url"
                placeholder="Image URL (optional)"
                value={serviceForm.image}
                onChange={(e) =>
                  setServiceForm({ ...serviceForm, image: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
              <textarea
                rows={2}
                placeholder="Detailed Overview"
                value={serviceForm.about}
                onChange={(e) =>
                  setServiceForm({ ...serviceForm, about: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
              <textarea
                rows={3}
                placeholder="Preparation Instructions (one per line)"
                value={serviceForm.instructionsText}
                onChange={(e) =>
                  setServiceForm({
                    ...serviceForm,
                    instructionsText: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                Create Service Package
              </button>
            </div>
          </form>

          {/* Services List */}
          <div className="space-y-4 lg:col-span-7">
            {services.map((svc) => (
              <div
                key={svc._id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"
              >
                <div className="flex items-center gap-3.5">
                  <SafeImage
                    src={svc.image}
                    alt={svc.name}
                    className="h-14 w-14 rounded-xl object-cover"
                  />
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {svc.name}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-1">
                      {svc.shortDescription}
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-emerald-700">
                      ${svc.price}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleDeleteService(svc._id)}
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {appointments.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              No appointments found.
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
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold uppercase text-slate-700">
                        {appt.bookingType}
                      </span>
                      <h3 className="text-base font-bold text-slate-900">
                        {appt.itemName}
                      </h3>
                      <StatusBadge status={appt.status} />
                      <StatusBadge
                        status={
                          String(appt.paymentStatus || "").toLowerCase() ===
                          "paid"
                            ? "paid"
                            : "pending"
                        }
                        label={`${appt.paymentMethod} (${appt.paymentStatus})`}
                      />
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Patient: <strong>{appt.patientName}</strong> (
                      {appt.patientEmail}, {appt.patientPhone})
                      {appt.paymentId && (
                        <span className="ml-2 font-mono text-[11px] text-slate-500">
                          &bull; ID: {appt.paymentId}
                        </span>
                      )}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-emerald-700">
                      Slot: {appt.appointmentDate} at {appt.appointmentTime}{" "}
                      &bull; Fee: ${appt.fees}
                    </p>
                  </div>

                  {!isFinal && (
                    <div className="flex flex-wrap items-center gap-2">
                      {appt.status === "pending" && (
                        <button
                          type="button"
                          onClick={() =>
                            handleAppointmentStatus(appt._id, "confirmed")
                          }
                          className="rounded-xl border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-100"
                        >
                          Confirm
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          handleAppointmentStatus(appt._id, "completed")
                        }
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Complete
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleAppointmentStatus(appt._id, "cancelled")
                        }
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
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
      )}
    </div>
  );
}
