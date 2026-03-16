const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const dentistsRouter = require("./routes/dentists");
const appointmentsRouter = require("./routes/appointments");
const { initializeDatabase } = require("./db/database");

async function createApp() {
  await initializeDatabase();

  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use(morgan("dev"));

  app.get("/api/health", (_request, response) => {
    response.json({ status: "ok" });
  });

  app.use("/api/dentists", dentistsRouter);
  app.use("/api/appointments", appointmentsRouter);

  app.use((error, _request, response, _next) => {
    const statusCode = error.statusCode || 500;
    response.status(statusCode).json({
      message: error.message || "Internal server error.",
    });
  });

  return app;
}

module.exports = {
  createApp,
};
