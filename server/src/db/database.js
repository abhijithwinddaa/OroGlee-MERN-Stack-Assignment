const fs = require("node:fs/promises");
const path = require("node:path");
const initSqlJs = require("sql.js");
const seedDentists = require("../data/seedDentists");

const dataDirectory = path.join(__dirname, "..", "..", "data");
const databaseFilePath = process.env.OROGLEE_DB_FILE
  ? path.resolve(process.env.OROGLEE_DB_FILE)
  : path.join(dataDirectory, "oroglee.sqlite");

let SQL;
let db;

async function persistDatabase() {
  const binaryArray = db.export();
  await fs.mkdir(dataDirectory, { recursive: true });
  await fs.writeFile(databaseFilePath, Buffer.from(binaryArray));
}

function mapRows(statement) {
  const rows = [];

  while (statement.step()) {
    rows.push(statement.getAsObject());
  }

  statement.free();
  return rows;
}

function runQuery(query, params = []) {
  const statement = db.prepare(query);
  statement.bind(params);
  return mapRows(statement);
}

function runCommand(query, params = []) {
  db.run(query, params);
}

function normalizeQueryLimit(rawValue) {
  const parsedValue = Number.parseInt(String(rawValue ?? "10"), 10);

  if (Number.isNaN(parsedValue)) {
    return 10;
  }

  return Math.min(Math.max(parsedValue, 1), 50);
}

function normalizeQueryPage(rawValue) {
  const parsedValue = Number.parseInt(String(rawValue ?? "1"), 10);

  if (Number.isNaN(parsedValue) || parsedValue < 1) {
    return 1;
  }

  return parsedValue;
}

async function seedDentistsIfEmpty() {
  const [{ total }] = runQuery("SELECT COUNT(*) AS total FROM dentists");

  if (Number(total) > 0) {
    return;
  }

  for (const dentist of seedDentists) {
    runCommand(
      `INSERT INTO dentists (
        name,
        qualification,
        experience,
        clinic_name,
        address,
        location,
        photo_url,
        specialization
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        dentist.name,
        dentist.qualification,
        dentist.experience,
        dentist.clinicName,
        dentist.address,
        dentist.location,
        dentist.photoUrl,
        dentist.specialization,
      ],
    );
  }

  await persistDatabase();
}

async function initializeDatabase() {
  if (db) {
    return db;
  }

  SQL = await initSqlJs({});

  let fileBuffer = null;
  try {
    fileBuffer = await fs.readFile(databaseFilePath);
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }
  }

  db = fileBuffer ? new SQL.Database(fileBuffer) : new SQL.Database();

  runCommand(`
    CREATE TABLE IF NOT EXISTS dentists (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      qualification TEXT NOT NULL,
      experience INTEGER NOT NULL,
      clinic_name TEXT NOT NULL,
      address TEXT NOT NULL,
      location TEXT NOT NULL,
      photo_url TEXT NOT NULL,
      specialization TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);

  runCommand(`
    CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      dentist_id INTEGER NOT NULL,
      patient_name TEXT NOT NULL,
      age INTEGER NOT NULL,
      gender TEXT NOT NULL,
      appointment_date TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Booked',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (dentist_id) REFERENCES dentists(id)
    )
  `);

  await seedDentistsIfEmpty();
  await persistDatabase();
  return db;
}

async function getDentists() {
  await initializeDatabase();
  return runQuery(
    `SELECT
      id,
      name,
      qualification,
      experience,
      clinic_name AS clinicName,
      address,
      location,
      photo_url AS photoUrl,
      specialization
    FROM dentists
    ORDER BY experience DESC, name ASC`,
  );
}

async function addDentist(dentist) {
  await initializeDatabase();

  runCommand(
    `INSERT INTO dentists (
      name,
      qualification,
      experience,
      clinic_name,
      address,
      location,
      photo_url,
      specialization
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      dentist.name,
      dentist.qualification,
      dentist.experience,
      dentist.clinicName,
      dentist.address,
      dentist.location,
      dentist.photoUrl,
      dentist.specialization,
    ],
  );

  const [createdDentist] = runQuery(
    `SELECT
      id,
      name,
      qualification,
      experience,
      clinic_name AS clinicName,
      address,
      location,
      photo_url AS photoUrl,
      specialization
    FROM dentists
    WHERE id = last_insert_rowid()`,
  );

  await persistDatabase();
  return createdDentist;
}

async function createAppointment(appointment) {
  await initializeDatabase();

  const [dentist] = runQuery(
    `SELECT id, name, clinic_name AS clinicName FROM dentists WHERE id = ?`,
    [appointment.dentistId],
  );

  if (!dentist) {
    const error = new Error("Selected dentist was not found.");
    error.statusCode = 404;
    throw error;
  }

  runCommand(
    `INSERT INTO appointments (
      dentist_id,
      patient_name,
      age,
      gender,
      appointment_date,
      status
    ) VALUES (?, ?, ?, ?, ?, ?)`,
    [
      appointment.dentistId,
      appointment.patientName,
      appointment.age,
      appointment.gender,
      appointment.appointmentDate,
      appointment.status ?? "Booked",
    ],
  );

  const [createdAppointment] = runQuery(
    `SELECT
      appointments.id,
      appointments.patient_name AS patientName,
      appointments.age,
      appointments.gender,
      appointments.appointment_date AS appointmentDate,
      appointments.status,
      dentists.name AS dentistName,
      dentists.clinic_name AS clinicName
    FROM appointments
    INNER JOIN dentists ON dentists.id = appointments.dentist_id
    WHERE appointments.id = last_insert_rowid()`,
  );

  await persistDatabase();
  return createdAppointment;
}

async function updateAppointmentStatus(appointmentId, status) {
  await initializeDatabase();

  runCommand(`UPDATE appointments SET status = ? WHERE id = ?`, [
    status,
    appointmentId,
  ]);

  const [updatedAppointment] = runQuery(
    `SELECT
      appointments.id,
      appointments.patient_name AS patientName,
      appointments.age,
      appointments.gender,
      appointments.appointment_date AS appointmentDate,
      appointments.status,
      dentists.name AS dentistName,
      dentists.clinic_name AS clinicName
    FROM appointments
    INNER JOIN dentists ON dentists.id = appointments.dentist_id
    WHERE appointments.id = ?`,
    [appointmentId],
  );

  if (!updatedAppointment) {
    const error = new Error("Appointment was not found.");
    error.statusCode = 404;
    throw error;
  }

  await persistDatabase();
  return updatedAppointment;
}

async function getAppointments(options = {}) {
  await initializeDatabase();

  const page = normalizeQueryPage(options.page);
  const limit = normalizeQueryLimit(options.limit);
  const offset = (page - 1) * limit;

  const useStatusFilter =
    typeof options.status === "string" &&
    options.status.trim() &&
    options.status !== "All";

  const statusFilter = useStatusFilter ? options.status.trim() : null;

  const whereClause = useStatusFilter ? "WHERE appointments.status = ?" : "";
  const whereParams = useStatusFilter ? [statusFilter] : [];

  const appointments = runQuery(
    `SELECT
      appointments.id,
      appointments.patient_name AS patientName,
      appointments.age,
      appointments.gender,
      appointments.appointment_date AS appointmentDate,
      appointments.status,
      dentists.name AS dentistName,
      dentists.clinic_name AS clinicName
    FROM appointments
    INNER JOIN dentists ON dentists.id = appointments.dentist_id
    ${whereClause}
    ORDER BY appointments.appointment_date ASC, appointments.created_at DESC`,
    whereParams,
  );

  const [{ total }] = runQuery(
    `SELECT COUNT(*) AS total
    FROM appointments
    ${useStatusFilter ? "WHERE status = ?" : ""}`,
    whereParams,
  );

  const totalItems = Number(total);
  const totalPages = Math.max(Math.ceil(totalItems / limit), 1);
  const paginatedData = appointments.slice(offset, offset + limit);

  return {
    data: paginatedData,
    pagination: {
      page,
      limit,
      totalItems,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  };
}

module.exports = {
  initializeDatabase,
  getDentists,
  addDentist,
  createAppointment,
  updateAppointmentStatus,
  getAppointments,
};
