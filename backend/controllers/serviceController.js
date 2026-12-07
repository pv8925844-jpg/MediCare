import mongoose from "mongoose";
import Service from "../models/Service.js";
import {
  generateUpcomingSlots,
  normalizeUpcomingSlots,
} from "../utils/slotUtils.js";

const formatService = (serviceDoc) => {
  const obj = serviceDoc.toObject ? serviceDoc.toObject() : { ...serviceDoc };
  obj.slots = normalizeUpcomingSlots(obj.slots);
  return obj;
};

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

/**
 * GET /api/services
 */
export const getServices = async (req, res) => {
  try {
    const { search, availability } = req.query;
    const filter = {};

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [{ name: regex }, { shortDescription: regex }];
    }

    if (availability === "true") {
      filter.availability = true;
    } else if (availability === "false") {
      filter.availability = false;
    }

    const services = await Service.find(filter).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      data: services.map(formatService),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch services",
      error: error.message,
    });
  }
};

/**
 * GET /api/services/:id
 */
export const getServiceById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid service ID" });
    }

    const service = await Service.findById(id);
    if (!service) {
      return res
        .status(404)
        .json({ success: false, message: "Service not found" });
    }

    res.status(200).json({ success: true, data: formatService(service) });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch service",
      error: error.message,
    });
  }
};

/**
 * POST /api/services
 */
export const createService = async (req, res) => {
  try {
    const {
      name,
      shortDescription,
      about,
      price,
      image,
      availability,
      instructions,
      slots,
    } = req.body;

    if (!name || !shortDescription || price === undefined) {
      return res.status(400).json({
        success: false,
        message: "Name, shortDescription, and price are required",
      });
    }

    const service = await Service.create({
      name: name.trim(),
      shortDescription: shortDescription.trim(),
      about: about?.trim() || "",
      price: Number(price),
      image: image?.trim() || "",
      availability: availability !== undefined ? Boolean(availability) : true,
      instructions: Array.isArray(instructions) ? instructions : [],
      slots:
        Array.isArray(slots) && slots.length > 0
          ? slots
          : generateUpcomingSlots(10),
    });

    res.status(201).json({
      success: true,
      message: "Service created successfully",
      data: service,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create service",
      error: error.message,
    });
  }
};

/**
 * PUT /api/services/:id
 */
export const updateService = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid service ID" });
    }

    const service = await Service.findById(id);
    if (!service) {
      return res
        .status(404)
        .json({ success: false, message: "Service not found" });
    }

    const updatableFields = [
      "name",
      "shortDescription",
      "about",
      "price",
      "image",
      "availability",
      "instructions",
      "slots",
    ];

    for (const field of updatableFields) {
      if (req.body[field] !== undefined) {
        service[field] = req.body[field];
      }
    }

    const updated = await service.save();
    res.status(200).json({
      success: true,
      message: "Service updated successfully",
      data: formatService(updated),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update service",
      error: error.message,
    });
  }
};

/**
 * DELETE /api/services/:id
 */
export const deleteService = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid service ID" });
    }

    const service = await Service.findByIdAndDelete(id);
    if (!service) {
      return res
        .status(404)
        .json({ success: false, message: "Service not found" });
    }

    res.status(200).json({
      success: true,
      message: "Service deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete service",
      error: error.message,
    });
  }
};
