import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import Doctor from "./models/Doctor.js";
import Service from "./models/Service.js";
import Appointment from "./models/Appointment.js";

const getUpcomingDate = (daysAhead) => {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  return date.toISOString().split("T")[0];
};

const buildDefaultSlots = () => [
  {
    date: getUpcomingDate(1),
    times: ["09:30 AM", "10:30 AM", "11:30 AM", "02:30 PM", "04:00 PM"],
  },
  {
    date: getUpcomingDate(2),
    times: ["09:00 AM", "11:00 AM", "01:30 PM", "03:30 PM", "05:00 PM"],
  },
  {
    date: getUpcomingDate(3),
    times: ["10:00 AM", "12:00 PM", "02:00 PM", "04:30 PM"],
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    await Promise.all([
      Doctor.deleteMany({}),
      Service.deleteMany({}),
      Appointment.deleteMany({}),
    ]);

    const salt = await bcrypt.genSalt(10);
    const defaultPasswordHash = await bcrypt.hash("doctor123", salt);

    const doctorsData = [
      {
        name: "Dr. Elena Vance",
        specialization: "Cardiology",
        qualification: "MD, FACC (Johns Hopkins)",
        experience: 14,
        location: "Heart & Vascular Wing, Floor 3",
        fees: 150,
        rating: 4.9,
        patientsCount: 1420,
        successRate: 99,
        about:
          "Dr. Elena Vance is a board-certified interventional cardiologist specializing in preventive heart care, echocardiography, and complex coronary management with over 14 years of clinical excellence.",
        image:
          "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=600&q=80",
        availability: true,
        email: "elena.vance@medicare.com",
        password: defaultPasswordHash,
        slots: buildDefaultSlots(),
      },
      {
        name: "Dr. Marcus Chen",
        specialization: "Neurology",
        qualification: "MD, PhD Neurology (Stanford)",
        experience: 11,
        location: "Neurosciences Center, Floor 4",
        fees: 165,
        rating: 4.8,
        patientsCount: 980,
        successRate: 97,
        about:
          "Dr. Marcus Chen treats migraines, epilepsy, stroke recovery, and movement disorders using evidence-based neurological diagnostics and personalized rehabilitation plans.",
        image:
          "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=600&q=80",
        availability: true,
        email: "marcus.chen@medicare.com",
        password: defaultPasswordHash,
        slots: buildDefaultSlots(),
      },
      {
        name: "Dr. Priya Nair",
        specialization: "Pediatrics",
        qualification: "MD, FAAP Pediatrics",
        experience: 9,
        location: "Children & Family Pavilion, Floor 2",
        fees: 110,
        rating: 4.9,
        patientsCount: 1850,
        successRate: 99,
        about:
          "Dr. Priya Nair provides compassionate care for infants, children, and adolescents, covering developmental screenings, immunizations, and pediatric respiratory care.",
        image:
          "https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=600&q=80",
        availability: true,
        email: "priya.nair@medicare.com",
        password: defaultPasswordHash,
        slots: buildDefaultSlots(),
      },
      {
        name: "Dr. Julian Brooks",
        specialization: "Orthopedics",
        qualification: "MS Ortho, Fellowship in Sports Medicine",
        experience: 16,
        location: "Orthopedic & Trauma Block, Floor 1",
        fees: 140,
        rating: 4.8,
        patientsCount: 1260,
        successRate: 98,
        about:
          "Dr. Julian Brooks focuses on minimally invasive joint arthroscopy, sports injury recovery, spine stabilization, and custom physical therapy protocols.",
        image:
          "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=600&q=80",
        availability: true,
        email: "julian.brooks@medicare.com",
        password: defaultPasswordHash,
        slots: buildDefaultSlots(),
      },
      {
        name: "Dr. Sofia Alvarez",
        specialization: "Dermatology",
        qualification: "MD, Board-Certified Dermatologist",
        experience: 8,
        location: "Outpatient Specialty Clinic, Floor 2",
        fees: 120,
        rating: 4.7,
        patientsCount: 890,
        successRate: 98,
        about:
          "Dr. Sofia Alvarez offers comprehensive medical and surgical dermatology, including eczema management, mole mapping, acne therapeutics, and skin cancer screenings.",
        image:
          "https://images.unsplash.com/photo-1651008376811-b90baee60c1f?auto=format&fit=crop&w=600&q=80",
        availability: true,
        email: "sofia.alvarez@medicare.com",
        password: defaultPasswordHash,
        slots: buildDefaultSlots(),
      },
      {
        name: "Dr. David Okafor",
        specialization: "General Medicine",
        qualification: "MBBS, MD Internal Medicine",
        experience: 12,
        location: "Primary Care Wing, Ground Floor",
        fees: 95,
        rating: 4.9,
        patientsCount: 2100,
        successRate: 99,
        about:
          "Dr. David Okafor leads preventive internal medicine and chronic disease management for diabetes, hypertension, thyroid health, and annual executive wellness.",
        image:
          "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=600&q=80",
        availability: false,
        email: "david.okafor@medicare.com",
        password: defaultPasswordHash,
        slots: buildDefaultSlots(),
      },
    ];

    const insertedDoctors = await Doctor.insertMany(doctorsData);

    const servicesData = [
      {
        name: "Comprehensive Blood Panel",
        shortDescription:
          "Complete CBC, lipid profile, liver & kidney function, HbA1c, and thyroid screening.",
        about:
          "Our Comprehensive Blood Panel evaluates 45+ vital biomarkers in a single visit to detect metabolic, cardiovascular, and nutritional imbalances early. Digital lab reports are delivered within 12 hours.",
        price: 85,
        image:
          "https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=800&q=80",
        availability: true,
        instructions: [
          "Fast for 8 to 10 hours prior to your appointment (water is permitted).",
          "Avoid strenuous exercise 24 hours before sample collection.",
          "Bring a list of current medications or supplements.",
        ],
        slots: buildDefaultSlots(),
      },
      {
        name: "3T High-Resolution MRI Scan",
        shortDescription:
          "Radiation-free detailed imaging for brain, spine, joints, and soft tissues.",
        about:
          "Performed on our quiet 3-Tesla wide-bore MRI scanner, providing crystal-clear diagnostic imaging reviewed by board-certified radiologists within 24 hours.",
        price: 320,
        image:
          "https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=800&q=80",
        availability: true,
        instructions: [
          "Remove all metallic jewelry, watches, and hairpins before entering.",
          "Inform the technologist if you have pacemakers, implants, or claustrophobia.",
          "Wear comfortable, metal-free clothing or change into a provided gown.",
        ],
        slots: buildDefaultSlots(),
      },
      {
        name: "Cardiac Echo & ECG Checkup",
        shortDescription:
          "12-lead electrocardiogram paired with transthoracic Doppler echocardiography.",
        about:
          "A non-invasive cardiac evaluation assessing heart rhythm, valve structure, and pumping efficiency, ideal for preventive screening or evaluating chest discomfort.",
        price: 175,
        image:
          "https://images.unsplash.com/photo-1530026405186-ed1f139313f8?auto=format&fit=crop&w=800&q=80",
        availability: true,
        instructions: [
          "Avoid caffeine and nicotine for at least 3 hours prior to testing.",
          "Do not apply lotions or oils on the chest area on the day of the exam.",
          "Arrive 15 minutes early to rest before baseline ECG readings.",
        ],
        slots: buildDefaultSlots(),
      },
      {
        name: "Executive Full Body Health Check",
        shortDescription:
          "All-in-one annual preventive package with labs, ultrasound, ECG, and physician consult.",
        about:
          "Designed for proactive health management, combining blood chemistry, abdominal ultrasound, chest imaging, cardiac screening, and a 30-minute physician review.",
        price: 290,
        image:
          "https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?auto=format&fit=crop&w=800&q=80",
        availability: true,
        instructions: [
          "Overnight fasting of 10 hours is required; morning slots recommended.",
          "Drink 2 glasses of water before the abdominal ultrasound.",
          "Bring previous annual medical reports for baseline comparison.",
        ],
        slots: buildDefaultSlots(),
      },
      {
        name: "Digital X-Ray & Bone Density Scan",
        shortDescription:
          "Low-dose digital radiography and DEXA bone mineral density assessment.",
        about:
          "Rapid, ultra-low-dose imaging for fractures, respiratory evaluation, and osteoporosis risk screening with immediate digital film access.",
        price: 95,
        image:
          "https://images.unsplash.com/photo-1582719471384-894fbb16e074?auto=format&fit=crop&w=800&q=80",
        availability: true,
        instructions: [
          "Avoid calcium supplements for 24 hours before a DEXA scan.",
          "Inform staff immediately if there is any possibility of pregnancy.",
          "Wear loose clothing without metal zippers or buttons.",
        ],
        slots: buildDefaultSlots(),
      },
      {
        name: "Orthopedic Physiotherapy Session",
        shortDescription:
          "One-on-one guided rehabilitation for post-surgery, sports injury, and back pain.",
        about:
          "Personalized 45-minute physiotherapy led by licensed musculoskeletal therapists combining manual mobilization, ultrasound therapy, and strength conditioning.",
        price: 75,
        image:
          "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=800&q=80",
        availability: true,
        instructions: [
          "Wear breathable athletic clothing and supportive sneakers.",
          "Bring any recent X-ray, MRI, or surgical discharge summaries.",
          "Stay well hydrated before and after your therapy session.",
        ],
        slots: buildDefaultSlots(),
      },
    ];

    const insertedServices = await Service.insertMany(servicesData);

    const sampleAppointments = [
      {
        bookingType: "doctor",
        doctorId: insertedDoctors[0]._id,
        itemName: insertedDoctors[0].name,
        itemSpecializationOrCategory: insertedDoctors[0].specialization,
        fees: insertedDoctors[0].fees,
        patientName: "Liam Carter",
        patientEmail: "liam.carter@example.com",
        patientPhone: "+1 (555) 234-8910",
        patientAge: 42,
        patientGender: "Male",
        appointmentDate: getUpcomingDate(1),
        appointmentTime: "10:30 AM",
        paymentMethod: "online",
        paymentStatus: "paid",
        status: "confirmed",
      },
      {
        bookingType: "doctor",
        doctorId: insertedDoctors[2]._id,
        itemName: insertedDoctors[2].name,
        itemSpecializationOrCategory: insertedDoctors[2].specialization,
        fees: insertedDoctors[2].fees,
        patientName: "Hannah Patel",
        patientEmail: "hannah.patel@example.com",
        patientPhone: "+1 (555) 781-3342",
        patientAge: 7,
        patientGender: "Female",
        appointmentDate: getUpcomingDate(2),
        appointmentTime: "11:00 AM",
        paymentMethod: "cash",
        paymentStatus: "pending",
        status: "pending",
      },
      {
        bookingType: "service",
        serviceId: insertedServices[0]._id,
        itemName: insertedServices[0].name,
        itemSpecializationOrCategory: "Diagnostic & Care Service",
        fees: insertedServices[0].price,
        patientName: "Liam Carter",
        patientEmail: "liam.carter@example.com",
        patientPhone: "+1 (555) 234-8910",
        patientAge: 42,
        patientGender: "Male",
        appointmentDate: getUpcomingDate(1),
        appointmentTime: "09:30 AM",
        paymentMethod: "online",
        paymentStatus: "paid",
        status: "completed",
      },
    ];

    await Appointment.insertMany(sampleAppointments);

    console.log(
      `Seeded ${insertedDoctors.length} doctors, ${insertedServices.length} services, and ${sampleAppointments.length} appointments.`
    );
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("Database seeding failed:", error);
    process.exit(1);
  }
};

seedDatabase();
