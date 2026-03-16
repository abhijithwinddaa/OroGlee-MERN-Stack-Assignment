const express = require("express");
const {
  createAppointment,
  getAppointments,
  updateAppointmentStatus,
} = require("../db/database");

const router = express.Router();
const validGenders = new Set(["Male", "Female", "Other"]);
const validAppointmentStatuses = new Set(["Booked", "Completed", "Cancelled"]);

function sanitizeText(value) {
  return String(value ?? "")
    .trim()
    .replace(/\s+/g, " ");
}

function parseSafeInteger(value) {
  if (!/^\d+$/.test(String(value ?? "").trim())) {
    return null;
  }

  return Number(value);
}

function validateAppointmentPayload(payload) {
  const patientName = sanitizeText(payload.patientName);

  if (!patientName) {
    return "patientName is required.";
  }

  if (patientName.length < 2 || patientName.length > 80) {
    return "patientName must be between 2 and 80 characters.";
  }

  const age = parseSafeInteger(payload.age);
  if (age === null || age <= 0 || age > 120) {
    return "age must be a valid positive number.";
  }

  if (!validGenders.has(sanitizeText(payload.gender))) {
    return "gender must be Male, Female, or Other.";
  }

  if (!payload.appointmentDate) {
    return "appointmentDate is required.";
  }

  const appointmentDate = new Date(payload.appointmentDate);
  if (Number.isNaN(appointmentDate.getTime())) {
    return "appointmentDate must be a valid date.";
  }

  const dentistId = parseSafeInteger(payload.dentistId);
  if (dentistId === null || dentistId <= 0) {
    return "dentistId is required.";
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  appointmentDate.setHours(0, 0, 0, 0);

  if (appointmentDate < today) {
    return "appointmentDate cannot be in the past.";
  }

  return null;
}

router.get("/", async (request, response, next) => {
  try {
    const appointments = await getAppointments({
      page: request.query.page,
      limit: request.query.limit,
      status: request.query.status,
    });
    response.json(appointments);
  } catch (error) {
    next(error);
  }
});

router.post("/", async (request, response, next) => {
  try {
    const validationError = validateAppointmentPayload(request.body);

    if (validationError) {
      return response.status(400).json({ message: validationError });
    }

    const appointment = await createAppointment({
      dentistId: Number(request.body.dentistId),
      patientName: sanitizeText(request.body.patientName),
      age: Number(request.body.age),
      gender: sanitizeText(request.body.gender),
      appointmentDate: request.body.appointmentDate,
      status: "Booked",
    });

    return response.status(201).json({
      message: "Appointment booked successfully.",
      data: appointment,
    });
  } catch (error) {
    return next(error);
  }
});

router.patch("/:id/status", async (request, response, next) => {
  try {
    const appointmentId = parseSafeInteger(request.params.id);
    const nextStatus = sanitizeText(request.body.status);

    if (appointmentId === null || appointmentId <= 0) {
      return response
        .status(400)
        .json({ message: "Valid appointment id is required." });
    }

    if (!validAppointmentStatuses.has(nextStatus)) {
      return response.status(400).json({
        message: "status must be one of Booked, Completed, or Cancelled.",
      });
    }

    const updatedAppointment = await updateAppointmentStatus(
      appointmentId,
      nextStatus,
    );

    return response.json({
      message: "Appointment status updated successfully.",
      data: updatedAppointment,
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
