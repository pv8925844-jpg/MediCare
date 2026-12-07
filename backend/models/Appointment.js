import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema(
  {
    bookingType: {
      type: String,
      enum: ["doctor", "service"],
      required: true,
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      default: null,
    },
    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      default: null,
    },
    itemName: { type: String, required: true, trim: true },
    itemSpecializationOrCategory: { type: String, default: "", trim: true },
    fees: { type: Number, required: true, min: 0 },
    patientName: { type: String, required: true, trim: true },
    patientEmail: { type: String, required: true, lowercase: true, trim: true },
    patientPhone: { type: String, required: true, trim: true },
    patientAge: { type: Number, min: 0, max: 150 },
    patientGender: { type: String, default: "Prefer not to say", trim: true },
    appointmentDate: { type: String, required: true, trim: true },
    appointmentTime: { type: String, required: true, trim: true },
    paymentMethod: {
      type: String,
      enum: ["Online", "Cash", "Pay at Clinic", "online", "cash"],
      default: "Cash",
    },
    paymentStatus: {
      type: String,
      enum: ["Paid", "Pending", "paid", "pending"],
      default: "Pending",
    },
    paymentId: {
      type: String,
      default: "",
      trim: true,
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "completed", "cancelled"],
      default: "pending",
    },
  },
  { timestamps: true }
);

const Appointment = mongoose.model("Appointment", appointmentSchema);

export default Appointment;
