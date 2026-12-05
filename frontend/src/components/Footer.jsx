import { Link } from "react-router-dom";
import { Activity, Clock, Mail, MapPin, Phone } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-emerald-100 bg-slate-900 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <Activity className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold text-white">
              Medi<span className="text-emerald-400">Care</span>
            </span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            Delivering compassionate, technology-driven clinical excellence with
            board-certified specialists, modern diagnostics, and seamless digital
            care.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
            Quick Links
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link to="/" className="transition hover:text-emerald-400">
                Home
              </Link>
            </li>
            <li>
              <Link to="/doctors" className="transition hover:text-emerald-400">
                Find a Doctor
              </Link>
            </li>
            <li>
              <Link to="/services" className="transition hover:text-emerald-400">
                Medical Services
              </Link>
            </li>
            <li>
              <Link
                to="/appointments"
                className="transition hover:text-emerald-400"
              >
                My Appointments
              </Link>
            </li>
            <li>
              <Link to="/contact" className="transition hover:text-emerald-400">
                Contact &amp; Emergency
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
            Core Services
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
            <li>Cardiology &amp; Heart Care</li>
            <li>3T MRI &amp; Diagnostic Imaging</li>
            <li>Preventive Health Screenings</li>
            <li>Pediatrics &amp; Family Medicine</li>
            <li>Orthopedic Rehabilitation</li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
            Hospital Contact
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-slate-400">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <span>450 Medical Center Pkwy, Health District, NY 10016</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>+1 (800) 555-0199 (24/7 Emergency)</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>care@medicarehospital.org</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Clock className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>OPD: Mon–Sat 8:00 AM – 8:00 PM</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800 py-5 text-center text-xs text-slate-500">
        &copy; {new Date().getFullYear()} MediCare Hospital &amp; Diagnostics. All
        rights reserved.
      </div>
    </footer>
  );
}
