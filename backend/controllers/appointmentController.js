import mongoose from "mongoose";
import Appointment from "../models/Appointment.js";
import Doctor from "../models/Doctor.js";
import Service from "../models/Service.js";
import { getMinUpcomingDate } from "../utils/slotUtils.js";

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);
const FINAL_STATUSES = ["completed", "cancelled"];
const VALID_STATUSES = ["pending", "confirmed", "completed", "cancelled"];

/**
 * POST /api/appointments
 * Book a doctor or service appointment with slot conflict protection.
 */
export const createAppointment = async (req, res) => {
  try {
    const {
      bookingType,
      doctorId,
      serviceId,
      itemName,
      itemSpecializationOrCategory,
      fees,
      patientName,
      patientEmail,
      patientPhone,
      patientAge,
      patientGender,
      appointmentDate,
      appointmentTime,
      paymentMethod = "Cash",
      paymentStatus: requestedPaymentStatus,
      paymentId = "",
    } = req.body;

    if (
      !bookingType ||
      !["doctor", "service"].includes(bookingType) ||
      !patientName ||
      !patientEmail ||
      !patientPhone ||
      !appointmentDate ||
      !appointmentTime
    ) {
      return res.status(400).json({
        success: false,
        message: "Missing required appointment booking fields",
      });
    }

    const minDate = getMinUpcomingDate();
    if (appointmentDate.trim() < minDate) {
      return res.status(400).json({
        success: false,
        message: `Appointment date must be on or after ${minDate}`,
      });
    }

    let resolvedItemName = itemName;
    let resolvedCategory = itemSpecializationOrCategory || "";
    let resolvedFees = fees;
    const duplicateQuery = {
      appointmentDate: appointmentDate.trim(),
      appointmentTime: appointmentTime.trim(),
      status: { $ne: "cancelled" },
    };

    if (bookingType === "doctor") {
      if (!doctorId || !isValidObjectId(doctorId)) {
        return res.status(400).json({
          success: false,
          message: "Valid doctorId is required for doctor bookings",
        });
      }
      const doctor = await Doctor.findById(doctorId);
      if (!doctor) {
        return res
          .status(404)
          .json({ success: false, message: "Doctor not found" });
      }
      if (!doctor.availability) {
        return res.status(400).json({
          success: false,
          message: "This doctor is currently unavailable for bookings",
        });
      }
      resolvedItemName = resolvedItemName || doctor.name;
      resolvedCategory = resolvedCategory || doctor.specialization;
      resolvedFees = resolvedFees !== undefined ? Number(resolvedFees) : doctor.fees;
      duplicateQuery.doctorId = doctorId;
    } else {
      if (!serviceId || !isValidObjectId(serviceId)) {
        return res.status(400).json({
          success: false,
          message: "Valid serviceId is required for service bookings",
        });
      }
      const service = await Service.findById(serviceId);
      if (!service) {
        return res
          .status(404)
          .json({ success: false, message: "Service not found" });
      }
      if (!service.availability) {
        return res.status(400).json({
          success: false,
          message: "This service is currently unavailable for bookings",
        });
      }
      resolvedItemName = resolvedItemName || service.name;
      resolvedCategory = resolvedCategory || "Diagnostic & Care Service";
      resolvedFees =
        resolvedFees !== undefined ? Number(resolvedFees) : service.price;
      duplicateQuery.serviceId = serviceId;
    }

    const existingBooking = await Appointment.findOne(duplicateQuery);
    if (existingBooking) {
      return res.status(400).json({
        success: false,
        message: "This slot is already booked",
      });
    }

    const isOnline = String(paymentMethod || "").trim().toLowerCase() === "online";
    const resolvedPaymentMethod = isOnline
      ? "Online"
      : String(paymentMethod || "").trim() === "Pay at Clinic"
      ? "Pay at Clinic"
      : "Cash";
    const resolvedPaymentStatus =
      isOnline || String(requestedPaymentStatus || "").trim().toLowerCase() === "paid"
        ? "Paid"
        : "Pending";
    const status = isOnline ? "confirmed" : "pending";

    const appointment = await Appointment.create({
      bookingType,
      doctorId: bookingType === "doctor" ? doctorId : null,
      serviceId: bookingType === "service" ? serviceId : null,
      itemName: resolvedItemName,
      itemSpecializationOrCategory: resolvedCategory,
      fees: Number(resolvedFees),
      patientName: patientName.trim(),
      patientEmail: patientEmail.trim().toLowerCase(),
      patientPhone: patientPhone.trim(),
      patientAge:
        patientAge !== undefined && patientAge !== ""
          ? Number(patientAge)
          : undefined,
      patientGender: patientGender?.trim() || "Prefer not to say",
      appointmentDate: appointmentDate.trim(),
      appointmentTime: appointmentTime.trim(),
      paymentMethod: resolvedPaymentMethod,
      paymentStatus: resolvedPaymentStatus,
      paymentId: paymentId ? String(paymentId).trim() : "",
      status,
    });

    res.status(201).json({
      success: true,
      message: "Appointment booked successfully",
      data: appointment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to book appointment",
      error: error.message,
    });
  }
};

/**
 * GET /api/appointments
 * Supports filters: email, doctorId, serviceId, bookingType, status
 */
export const getAppointments = async (req, res) => {
  try {
    const { email, doctorId, serviceId, bookingType, status } = req.query;
    const filter = {};

    if (email && email.trim()) {
      filter.patientEmail = email.trim().toLowerCase();
    }

    if (doctorId && isValidObjectId(doctorId)) {
      filter.doctorId = doctorId;
    }

    if (serviceId && isValidObjectId(serviceId)) {
      filter.serviceId = serviceId;
    }

    if (bookingType && ["doctor", "service"].includes(bookingType)) {
      filter.bookingType = bookingType;
    }

    if (status && VALID_STATUSES.includes(status)) {
      filter.status = status;
    }

    const appointments = await Appointment.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: appointments });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch appointments",
      error: error.message,
    });
  }
};

/**
 * PATCH /api/appointments/:id/status
 */
export const updateAppointmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!isValidObjectId(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid appointment ID" });
    }

    if (!status || !VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status value",
      });
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res
        .status(404)
        .json({ success: false, message: "Appointment not found" });
    }

    if (FINAL_STATUSES.includes(appointment.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot change status of an already ${appointment.status} appointment`,
      });
    }

    appointment.status = status;
    if (status === "completed") {
      appointment.paymentStatus = "Paid";
    }

    await appointment.save();

    res.status(200).json({
      success: true,
      message: `Appointment marked as ${status}`,
      data: appointment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update appointment status",
      error: error.message,
    });
  }
};

/**
 * PATCH /api/appointments/:id/reschedule
 */
export const rescheduleAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const { appointmentDate, appointmentTime } = req.body;

    if (!isValidObjectId(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid appointment ID" });
    }

    if (!appointmentDate || !appointmentTime) {
      return res.status(400).json({
        success: false,
        message: "New appointmentDate and appointmentTime are required",
      });
    }

    const minDate = getMinUpcomingDate();
    if (appointmentDate.trim() < minDate) {
      return res.status(400).json({
        success: false,
        message: `Appointment date must be on or after ${minDate}`,
      });
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res
        .status(404)
        .json({ success: false, message: "Appointment not found" });
    }

    if (FINAL_STATUSES.includes(appointment.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot reschedule a ${appointment.status} appointment`,
      });
    }

    const conflictQuery = {
      _id: { $ne: appointment._id },
      appointmentDate: appointmentDate.trim(),
      appointmentTime: appointmentTime.trim(),
      status: { $ne: "cancelled" },
    };

    if (appointment.bookingType === "doctor" && appointment.doctorId) {
      conflictQuery.doctorId = appointment.doctorId;
    } else if (appointment.bookingType === "service" && appointment.serviceId) {
      conflictQuery.serviceId = appointment.serviceId;
    }

    const conflict = await Appointment.findOne(conflictQuery);
    if (conflict) {
      return res.status(400).json({
        success: false,
        message: "This slot is already booked",
      });
    }

    appointment.appointmentDate = appointmentDate.trim();
    appointment.appointmentTime = appointmentTime.trim();
    await appointment.save();

    res.status(200).json({
      success: true,
      message: "Appointment rescheduled successfully",
      data: appointment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to reschedule appointment",
      error: error.message,
    });
  }
};
