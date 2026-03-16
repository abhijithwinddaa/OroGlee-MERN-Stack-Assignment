const path = require("node:path");
const fs = require("node:fs/promises");
const test = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");

const testDbPath = path.join(__dirname, "..", "data", "oroglee.test.sqlite");
process.env.OROGLEE_DB_FILE = testDbPath;

const { createApp } = require("./app");

let app;

test.before(async () => {
  await fs.rm(testDbPath, { force: true });
  app = await createApp();
});

test.after(async () => {
  await fs.rm(testDbPath, { force: true });
});

test("GET /api/health returns ok", async () => {
  const response = await request(app).get("/api/health");

  assert.equal(response.status, 200);
  assert.equal(response.body.status, "ok");
});

test("GET /api/dentists returns seeded dentists", async () => {
  const response = await request(app).get("/api/dentists");

  assert.equal(response.status, 200);
  assert.ok(Array.isArray(response.body.data));
  assert.ok(response.body.data.length >= 6);
});

test("POST /api/appointments creates appointment", async () => {
  const response = await request(app).post("/api/appointments").send({
    dentistId: 1,
    patientName: "Test Person",
    age: 31,
    gender: "Male",
    appointmentDate: "2099-01-01",
  });

  assert.equal(response.status, 201);
  assert.equal(response.body.data.status, "Booked");
  assert.equal(response.body.data.patientName, "Test Person");
});

test("GET /api/appointments supports pagination", async () => {
  const response = await request(app).get("/api/appointments?page=1&limit=2");

  assert.equal(response.status, 200);
  assert.ok(Array.isArray(response.body.data));
  assert.equal(response.body.pagination.page, 1);
  assert.equal(response.body.pagination.limit, 2);
});

test("PATCH /api/appointments/:id/status updates appointment", async () => {
  const createResponse = await request(app).post("/api/appointments").send({
    dentistId: 1,
    patientName: "Status Person",
    age: 25,
    gender: "Female",
    appointmentDate: "2099-01-02",
  });

  const appointmentId = createResponse.body.data.id;

  const updateResponse = await request(app)
    .patch(`/api/appointments/${appointmentId}/status`)
    .send({ status: "Completed" });

  assert.equal(updateResponse.status, 200);
  assert.equal(updateResponse.body.data.status, "Completed");
});
