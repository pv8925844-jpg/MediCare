import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Award,
  CalendarCheck,
  Clock,
  HeartPulse,
  Quote,
  ShieldCheck,
  Star,
  Stethoscope,
} from "lucide-react";
import api from "../api/axios";
import SafeImage from "../components/SafeImage";
import StatusBadge from "../components/StatusBadge";

const HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: "NABH & JCI Accredited",
    desc: "International clinical safety and sterilization protocols.",
  },
  {
    icon: Clock,
    title: "24/7 Emergency Care",
    desc: "Rapid trauma response and round-the-clock ICU teams.",
  },
  {
    icon: Stethoscope,
    title: "Board-Certified Doctors",
    desc: "Experienced specialists across 20+ medical departments.",
  },
  {
    icon: CalendarCheck,
    title: "Instant Digital Booking",
    desc: "Real-time slot availability with zero waiting room friction.",
  },
];

const TESTIMONIALS = [
  {
    name: "Rachel Dawson",
    role: "Cardiology Patient",
    quote:
      "Booking an appointment with Dr. Elena Vance took under two minutes. Her consultation was thorough, unhurried, and my digital report was ready the same afternoon.",
  },
  {
    name: "Dr. Marcus Chen",
    role: "Lead Neurologist",
    quote:
      "MediCare's integrated Doctor Panel lets our clinical team manage daily schedules, track follow-ups, and review diagnostic slots effortlessly.",
  },
  {
    name: "Samuel Rodriguez",
    role: "Preventive Health Check",
    quote:
      "From the Executive Full Body Checkup to the lab team's clear fasting instructions, the entire hospital experience felt modern and deeply reassuring.",
  },
];

export default function Home() {
  const [doctors, setDoctors] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHighlights = async () => {
      try {
        const [docRes, svcRes] = await Promise.all([
          api.get("/api/doctors"),
          api.get("/api/services"),
        ]);
        setDoctors((docRes.data?.data || []).slice(0, 4));
        setServices((svcRes.data?.data || []).slice(0, 4));
      } catch (err) {
        console.error("Failed to load home highlights:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchHighlights();
  }, []);

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-800 text-white">
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(circle_at_top_right,_#34d399,_transparent_55%)]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-2 lg:px-8">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-800/60 px-3.5 py-1.5 text-xs font-semibold text-emerald-200">
              <HeartPulse className="h-4 w-4 text-emerald-300" />
              Trusted Multi-Specialty Hospital &amp; Diagnostics
            </div>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Compassionate Care,{" "}
              <span className="text-emerald-300">Modern Precision.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-emerald-100/90 sm:text-lg">
              Connect with top specialists, schedule diagnostic scans, and
              manage your entire healthcare journey online with MediCare&apos;s
              seamless patient-first platform.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/doctors"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-950/30 transition hover:bg-emerald-400"
              >
                Book Appointment
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/services"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
              >
                Explore Services
              </Link>
            </div>
            <div className="mt-10 grid grid-cols-3 gap-6 border-t border-emerald-700/60 pt-7">
              <div>
                <p className="text-2xl font-bold text-white sm:text-3xl">50+</p>
                <p className="text-xs text-emerald-200">Specialist Doctors</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-white sm:text-3xl">99%</p>
                <p className="text-xs text-emerald-200">Patient Satisfaction</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-white sm:text-3xl">24/7</p>
                <p className="text-xs text-emerald-200">Emergency Support</p>
              </div>
            </div>
          </div>

          <div className="relative hidden lg:block">
            <div className="overflow-hidden rounded-3xl border border-white/15 bg-white/10 p-3 shadow-2xl backdrop-blur">
              <SafeImage
                src="https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=900&q=80"
                alt="MediCare Modern Hospital Campus"
                className="h-[420px] w-full rounded-2xl object-cover"
              />
            </div>
            <div className="absolute -bottom-5 -left-6 rounded-2xl border border-emerald-100 bg-white p-4 text-slate-900 shadow-xl">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <Award className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    ISO 9001 Certified
                  </p>
                  <p className="text-xs text-slate-500">
                    Digital Diagnostic Lab &amp; OPD
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Highlights Strip */}
      <section className="border-b border-emerald-100 bg-white">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-3.5 rounded-2xl border border-slate-100 bg-slate-50/60 p-4"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    {item.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured Doctors */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
              Our Specialists
            </span>
            <h2 className="mt-1 text-3xl font-bold text-slate-900">
              Featured Doctors
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Book instant consultations with top-rated board-certified
              physicians.
            </p>
          </div>
          <Link
            to="/doctors"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 transition hover:text-emerald-700"
          >
            View All Doctors <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-80 animate-pulse rounded-2xl bg-slate-200"
              />
            ))}
          </div>
        ) : doctors.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            No doctors found yet. Run the database seeder or add doctors from
            the Admin Panel.
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {doctors.map((doc) => (
              <Link
                key={doc._id}
                to={`/doctors/${doc._id}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition hover:-translate-y-1 hover:border-emerald-200 hover:shadow-md"
              >
                <div className="relative h-52 overflow-hidden bg-emerald-50">
                  <SafeImage
                    src={doc.image}
                    alt={doc.name}
                    fallbackText={doc.specialization}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <div className="absolute right-3 top-3">
                    <StatusBadge
                      status={doc.availability ? "available" : "unavailable"}
                      label={doc.availability ? "Available" : "Unavailable"}
                    />
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600">
                    {doc.specialization}
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-slate-900">
                    {doc.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {doc.qualification}
                  </p>
                  <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4 text-sm">
                    <span className="flex items-center gap-1 font-medium text-amber-600">
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                      {doc.rating || 4.8}
                    </span>
                    <span className="font-bold text-slate-900">
                      ${doc.fees}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured Services */}
      <section className="bg-emerald-50/50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                Diagnostics &amp; Care
              </span>
              <h2 className="mt-1 text-3xl font-bold text-slate-900">
                Featured Medical Services
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                State-of-the-art imaging, preventive lab panels, and therapy
                sessions.
              </p>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 transition hover:text-emerald-700"
            >
              View All Services <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-72 animate-pulse rounded-2xl bg-slate-200"
                />
              ))}
            </div>
          ) : services.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              No services available yet.
            </div>
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {services.map((svc) => (
                <Link
                  key={svc._id}
                  to={`/services/${svc._id}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="relative h-44 overflow-hidden bg-teal-50">
                    <SafeImage
                      src={svc.image}
                      alt={svc.name}
                      fallbackText={svc.name}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="text-base font-bold text-slate-900">
                      {svc.name}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                      {svc.shortDescription}
                    </p>
                    <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4">
                      <span className="text-base font-bold text-emerald-700">
                        ${svc.price}
                      </span>
                      <span className="text-xs font-semibold text-emerald-600 group-hover:underline">
                        View &amp; Book &rarr;
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
            Community Voices
          </span>
          <h2 className="mt-1 text-3xl font-bold text-slate-900">
            Trusted by Patients &amp; Physicians
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((item) => (
            <div
              key={item.name}
              className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm"
            >
              <Quote className="h-8 w-8 text-emerald-200" />
              <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-600">
                &ldquo;{item.quote}&rdquo;
              </p>
              <div className="mt-6 border-t border-slate-100 pt-4">
                <p className="text-sm font-bold text-slate-900">{item.name}</p>
                <p className="text-xs font-medium text-emerald-600">
                  {item.role}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
