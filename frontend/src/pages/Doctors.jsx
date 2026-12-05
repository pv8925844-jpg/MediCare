import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MapPin, Search, Star, Stethoscope } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";
import SafeImage from "../components/SafeImage";
import StatusBadge from "../components/StatusBadge";

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDoctors = async () => {
      setLoading(true);
      try {
        const params = {};
        if (search.trim()) params.search = search.trim();
        if (availabilityFilter === "available") params.availability = "true";

        const res = await api.get("/api/doctors", { params });
        setDoctors(res.data?.data || []);
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to load doctors");
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchDoctors, 200);
    return () => clearTimeout(timer);
  }, [search, availabilityFilter]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-3xl bg-gradient-to-r from-emerald-700 to-teal-700 px-6 py-10 text-white shadow-sm sm:px-10">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-emerald-100">
          <Stethoscope className="h-3.5 w-3.5" />
          MediCare Medical Directory
        </span>
        <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">
          Find Your Specialist Doctor
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-emerald-100 sm:text-base">
          Search by physician name or medical specialty and book a verified
          consultation slot online.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by doctor name or specialization (e.g. Cardiology)..."
              className="w-full rounded-xl border-0 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 shadow-sm outline-none ring-2 ring-transparent focus:ring-emerald-300"
            />
          </div>
          <div className="inline-flex rounded-xl bg-emerald-800/70 p-1">
            <button
              type="button"
              onClick={() => setAvailabilityFilter("all")}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                availabilityFilter === "all"
                  ? "bg-white text-emerald-800 shadow-sm"
                  : "text-emerald-100 hover:text-white"
              }`}
            >
              All Doctors
            </button>
            <button
              type="button"
              onClick={() => setAvailabilityFilter("available")}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                availabilityFilter === "available"
                  ? "bg-white text-emerald-800 shadow-sm"
                  : "text-emerald-100 hover:text-white"
              }`}
            >
              Available Only
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-96 animate-pulse rounded-2xl bg-slate-200"
            />
          ))}
        </div>
      ) : doctors.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-700">
            No doctors matched your filter
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your search term or switching back to &ldquo;All
            Doctors&rdquo;.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {doctors.map((doc) => (
            <div
              key={doc._id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition hover:border-emerald-200 hover:shadow-md"
            >
              <div className="relative h-56 bg-emerald-50">
                <SafeImage
                  src={doc.image}
                  alt={doc.name}
                  fallbackText={doc.specialization}
                  className="h-full w-full object-cover"
                />
                <div className="absolute right-3 top-3">
                  <StatusBadge
                    status={doc.availability ? "available" : "unavailable"}
                    label={doc.availability ? "Available" : "Unavailable"}
                  />
                </div>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                      {doc.specialization}
                    </span>
                    <h2 className="mt-0.5 text-xl font-bold text-slate-900">
                      {doc.name}
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-700">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {doc.rating || 4.8}
                  </span>
                </div>

                <p className="mt-1 text-xs font-medium text-slate-500">
                  {doc.qualification}
                </p>

                <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                  <p>
                    <span className="font-semibold text-slate-800">
                      Experience:
                    </span>{" "}
                    {doc.experience} years
                  </p>
                  <p className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                    <span>{doc.location || "MediCare Main Campus"}</span>
                  </p>
                </div>

                <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-5">
                  <div>
                    <p className="text-[11px] uppercase tracking-wide text-slate-400">
                      Consultation Fee
                    </p>
                    <p className="text-lg font-extrabold text-slate-900">
                      ${doc.fees}
                    </p>
                  </div>
                  <Link
                    to={`/doctors/${doc._id}`}
                    className="rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                  >
                    Book Appointment
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
