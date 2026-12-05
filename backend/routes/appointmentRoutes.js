import express from "express";
import {
  createAppointment,
  getAppointments,
  rescheduleAppointment,
  updateAppointmentStatus,
} from "../controllers/appointmentController.js";

const router = express.Router();

router.post("/", createAppointment);
router.get("/", getAppointments);
router.patch("/:id/status", updateAppointmentStatus);
router.patch("/:id/reschedule", rescheduleAppointment);

export default router;
