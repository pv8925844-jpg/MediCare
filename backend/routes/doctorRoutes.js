import express from "express";
import {
  createDoctor,
  deleteDoctor,
  getDoctorById,
  getDoctors,
  loginDoctor,
  toggleDoctorAvailability,
  updateDoctor,
} from "../controllers/doctorController.js";

const router = express.Router();

router.get("/", getDoctors);
router.post("/login", loginDoctor);
router.get("/:id", getDoctorById);
router.post("/", createDoctor);
router.put("/:id", updateDoctor);
router.patch("/:id/availability", toggleDoctorAvailability);
router.delete("/:id", deleteDoctor);

export default router;
