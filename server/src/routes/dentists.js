const express = require("express");
const { addDentist, getDentists } = require("../db/database");

const router = express.Router();

function validateDentistPayload(payload) {
  const requiredFields = [
    "name",
    "qualification",
    "experience",
    "clinicName",
    "address",
    "location",
    "photoUrl",
    "specialization",
  ];

  for (const field of requiredFields) {
    if (!payload[field] && payload[field] !== 0) {
      return `${field} is required.`;
    }
  }

  if (
    Number.isNaN(Number(payload.experience)) ||
    Number(payload.experience) < 0
  ) {
    return "experience must be a valid positive number.";
  }

  return null;
}

router.get("/", async (_request, response, next) => {
  try {
    const dentists = await getDentists();
    response.json({ data: dentists });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (request, response, next) => {
  try {
    const validationError = validateDentistPayload(request.body);

    if (validationError) {
      return response.status(400).json({ message: validationError });
    }

    const dentist = await addDentist({
      ...request.body,
      experience: Number(request.body.experience),
    });

    return response.status(201).json({
      message: "Dentist added successfully.",
      data: dentist,
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
