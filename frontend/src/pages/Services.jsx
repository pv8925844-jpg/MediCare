import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FlaskConical, Search } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";
import SafeImage from "../components/SafeImage";
import StatusBadge from "../components/StatusBadge";

export default function Services() {
  const [services, setServices] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchServices = async () => {
      setLoading(true);
      try {
        const params = {};
        if (search.trim()) params.search = search.trim();
        const res = await api.get("/api/services", { params });
        setServices(res.data?.data || []);
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to load services");
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchServices, 200);
    return () => clearTimeout(timer);
  }, [search]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-3xl bg-gradient-to-r from-teal-700 to-emerald-700 px-6 py-10 text-white shadow-sm sm:px-10">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-emerald-100">
          <FlaskConical className="h-3.5 w-3.5" />
          Diagnostic Labs &amp; Wellness Packages
        </span>
        <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">
          Medical &amp; Diagnostic Services
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-emerald-100 sm:text-base">
          Browse lab panels, imaging scans, and outpatient rehabilitation
          sessions with transparent pricing and preparation guidelines.
        </p>

        <div className="relative mt-6 max-w-xl">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search diagnostics (e.g. MRI, Blood Panel, Cardiac)..."
            className="w-full rounded-xl border-0 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 shadow-sm outline-none ring-2 ring-transparent focus:ring-emerald-300"
          />
        </div>
      </div>

      {loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-80 animate-pulse rounded-2xl bg-slate-200"
            />
          ))}
        </div>
      ) : services.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-700">
            No services found
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Try a different search keyword.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((svc) => (
            <div
              key={svc._id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition hover:border-emerald-200 hover:shadow-md"
            >
              <div className="relative h-48 bg-teal-50">
                <SafeImage
                  src={svc.image}
                  alt={svc.name}
                  fallbackText={svc.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute right-3 top-3">
                  <StatusBadge
                    status={svc.availability ? "available" : "unavailable"}
                    label={svc.availability ? "Available" : "Unavailable"}
                  />
                </div>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <h2 className="text-xl font-bold text-slate-900">{svc.name}</h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                  {svc.shortDescription}
                </p>

                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-wide text-slate-400">
                      Package Price
                    </p>
                    <p className="text-lg font-extrabold text-emerald-700">
                      ${svc.price}
                    </p>
                  </div>
                  <Link
                    to={`/services/${svc._id}`}
                    className="rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                  >
                    View &amp; Book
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
