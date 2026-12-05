import mongoose from "mongoose";

const slotSchema = new mongoose.Schema(
  {
    date: { type: String, required: true, trim: true },
    times: [{ type: String, trim: true }],
  },
  { _id: false }
);

const doctorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    specialization: { type: String, required: true, trim: true },
    qualification: { type: String, required: true, trim: true },
    experience: { type: Number, default: 1, min: 0 },
    location: { type: String, default: "MediCare Main Campus", trim: true },
    fees: { type: Number, required: true, min: 0 },
    rating: { type: Number, default: 4.8, min: 0, max: 5 },
    patientsCount: { type: Number, default: 100, min: 0 },
    successRate: { type: Number, default: 98, min: 0, max: 100 },
    about: { type: String, default: "", trim: true },
    image: { type: String, default: "", trim: true },
    availability: { type: Boolean, default: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true },
    slots: { type: [slotSchema], default: [] },
  },
  { timestamps: true }
);

const Doctor = mongoose.model("Doctor", doctorSchema);

export default Doctor;
