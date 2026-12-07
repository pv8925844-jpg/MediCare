import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import Doctor from "../models/Doctor.js";
import {
  generateUpcomingSlots,
  normalizeUpcomingSlots,
} from "../utils/slotUtils.js";

const sanitizeDoctor = (doctorDoc) => {
  const obj = doctorDoc.toObject ? doctorDoc.toObject() : { ...doctorDoc };
  delete obj.password;
  obj.slots = normalizeUpcomingSlots(obj.slots);
  return obj;
};

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

/**
 * GET /api/doctors
 * Supports optional ?search= and ?availability=true|false
 */
export const getDoctors = async (req, res) => {
  try {
    const { search, availability } = req.query;
    const filter = {};

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [{ name: regex }, { specialization: regex }];
    }

    if (availability === "true") {
      filter.availability = true;
    } else if (availability === "false") {
      filter.availability = false;
    }

    const doctors = await Doctor.find(filter)
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: doctors.map(sanitizeDoctor),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch doctors",
      error: error.message,
    });
  }
};

/**
 * GET /api/doctors/:id
 */
export const getDoctorById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid doctor ID" });
    }

    const doctor = await Doctor.findById(id).select("-password");
    if (!doctor) {
      return res
        .status(404)
        .json({ success: false, message: "Doctor not found" });
    }

    res.status(200).json({ success: true, data: sanitizeDoctor(doctor) });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch doctor",
      error: error.message,
    });
  }
};

/**
 * POST /api/doctors
 */
export const createDoctor = async (req, res) => {
  try {
    const {
      name,
      specialization,
      qualification,
      experience,
      location,
      fees,
      rating,
      patientsCount,
      successRate,
      about,
      image,
      availability,
      email,
      password,
      slots,
    } = req.body;

    if (!name || !specialization || !qualification || fees === undefined || !email || !password) {
      return res.status(400).json({
        success: false,
        message:
          "Name, specialization, qualification, fees, email, and password are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await Doctor.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: "A doctor with this email already exists",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const doctor = await Doctor.create({
      name: name.trim(),
      specialization: specialization.trim(),
      qualification: qualification.trim(),
      experience: Number(experience) || 0,
      location: location?.trim() || "MediCare Main Campus",
      fees: Number(fees),
      rating: rating !== undefined ? Number(rating) : 4.8,
      patientsCount: patientsCount !== undefined ? Number(patientsCount) : 100,
      successRate: successRate !== undefined ? Number(successRate) : 98,
      about: about?.trim() || "",
      image: image?.trim() || "",
      availability: availability !== undefined ? Boolean(availability) : true,
      email: normalizedEmail,
      password: hashedPassword,
      slots:
        Array.isArray(slots) && slots.length > 0
          ? slots
          : generateUpcomingSlots(10),
    });

    res.status(201).json({
      success: true,
      message: "Doctor created successfully",
      data: sanitizeDoctor(doctor),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create doctor",
      error: error.message,
    });
  }
};

/**
 * PUT /api/doctors/:id
 */
export const updateDoctor = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid doctor ID" });
    }

    const doctor = await Doctor.findById(id);
    if (!doctor) {
      return res
        .status(404)
        .json({ success: false, message: "Doctor not found" });
    }

    const updatableFields = [
      "name",
      "specialization",
      "qualification",
      "experience",
      "location",
      "fees",
      "rating",
      "patientsCount",
      "successRate",
      "about",
      "image",
      "availability",
      "slots",
    ];

    for (const field of updatableFields) {
      if (req.body[field] !== undefined) {
        doctor[field] = req.body[field];
      }
    }

    if (req.body.email && req.body.email.trim().toLowerCase() !== doctor.email) {
      const normalizedEmail = req.body.email.trim().toLowerCase();
      const duplicate = await Doctor.findOne({
        email: normalizedEmail,
        _id: { $ne: id },
      });
      if (duplicate) {
        return res.status(400).json({
          success: false,
          message: "Email is already in use by another doctor",
        });
      }
      doctor.email = normalizedEmail;
    }

    if (req.body.password && req.body.password.trim()) {
      const salt = await bcrypt.genSalt(10);
      doctor.password = await bcrypt.hash(req.body.password.trim(), salt);
    }

    const updated = await doctor.save();
    res.status(200).json({
      success: true,
      message: "Doctor updated successfully",
      data: sanitizeDoctor(updated),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update doctor",
      error: error.message,
    });
  }
};

/**
 * PATCH /api/doctors/:id/availability
 */
export const toggleDoctorAvailability = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid doctor ID" });
    }

    const doctor = await Doctor.findById(id);
    if (!doctor) {
      return res
        .status(404)
        .json({ success: false, message: "Doctor not found" });
    }

    doctor.availability = !doctor.availability;
    await doctor.save();

    res.status(200).json({
      success: true,
      message: `Doctor availability set to ${doctor.availability ? "available" : "unavailable"}`,
      data: sanitizeDoctor(doctor),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to toggle doctor availability",
      error: error.message,
    });
  }
};

/**
 * DELETE /api/doctors/:id
 */
export const deleteDoctor = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid doctor ID" });
    }

    const doctor = await Doctor.findByIdAndDelete(id);
    if (!doctor) {
      return res
        .status(404)
        .json({ success: false, message: "Doctor not found" });
    }

    res.status(200).json({
      success: true,
      message: "Doctor deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete doctor",
      error: error.message,
    });
  }
};

/**
 * POST /api/doctors/login
 */
export const loginDoctor = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const doctor = await Doctor.findOne({ email: email.trim().toLowerCase() });
    if (!doctor) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(password, doctor.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      return res.status(500).json({
        success: false,
        message: "Server configuration error: JWT_SECRET is not set",
      });
    }

    const token = jwt.sign(
      { id: doctor._id, email: doctor.email, role: "doctor" },
      jwtSecret,
      { expiresIn: "7d" }
    );

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      doctor: sanitizeDoctor(doctor),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to login",
      error: error.message,
    });
  }
};
