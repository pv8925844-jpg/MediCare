import mongoose from "mongoose";

const slotSchema = new mongoose.Schema(
  {
    date: { type: String, required: true, trim: true },
    times: [{ type: String, trim: true }],
  },
  { _id: false }
);

const serviceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    shortDescription: { type: String, required: true, trim: true },
    about: { type: String, default: "", trim: true },
    price: { type: Number, required: true, min: 0 },
    image: { type: String, default: "", trim: true },
    availability: { type: Boolean, default: true },
    instructions: [{ type: String, trim: true }],
    slots: { type: [slotSchema], default: [] },
  },
  { timestamps: true }
);

const Service = mongoose.model("Service", serviceSchema);

export default Service;
