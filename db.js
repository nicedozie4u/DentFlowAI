// db.js
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'dentflow.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ Database connection error:', err.message);
  } else {
    console.log('✅ Connected to SQLite database');
  }
});

db.serialize(() => {
  // Users Table
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    email TEXT UNIQUE,
    password TEXT,
    role TEXT,
    name TEXT
  )`, (err) => { if (err) console.error(err); });

  // Patients
  db.run(`CREATE TABLE IF NOT EXISTS patients (
    id INTEGER PRIMARY KEY,
    firstName TEXT,
    lastName TEXT,
    dob TEXT,
    phone TEXT,
    email TEXT,
    address TEXT,
    medicalHistory TEXT,
    insuranceProvider TEXT,
    insuranceId TEXT,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP
  )`, (err) => { if (err) console.error(err); });

  // Dentists
  db.run(`CREATE TABLE IF NOT EXISTS dentists (
    id INTEGER PRIMARY KEY,
    name TEXT,
    specialty TEXT
  )`, (err) => { if (err) console.error(err); });

  // Appointments
  db.run(`CREATE TABLE IF NOT EXISTS appointments (
    id INTEGER PRIMARY KEY,
    patientId INTEGER,
    dentistId INTEGER,
    startTime TEXT,
    endTime TEXT,
    type TEXT,
    status TEXT DEFAULT 'scheduled',
    notes TEXT,
    FOREIGN KEY(patientId) REFERENCES patients(id)
  )`, (err) => { if (err) console.error(err); });

  // Treatments
  db.run(`CREATE TABLE IF NOT EXISTS treatments (
    id INTEGER PRIMARY KEY,
    patientId INTEGER,
    toothNumber TEXT,
    condition TEXT,
    procedureCode TEXT,
    estimatedCost REAL,
    priority TEXT,
    notes TEXT,
    date TEXT DEFAULT CURRENT_TIMESTAMP
  )`, (err) => { if (err) console.error(err); });

  // Invoices
  db.run(`CREATE TABLE IF NOT EXISTS invoices (
    id INTEGER PRIMARY KEY,
    patientId INTEGER,
    appointmentId INTEGER,
    total REAL,
    insurancePortion REAL,
    patientPortion REAL,
    status TEXT DEFAULT 'pending',
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP
  )`, (err) => { if (err) console.error(err); });

  // Claims
  db.run(`CREATE TABLE IF NOT EXISTS claims (
    id INTEGER PRIMARY KEY,
    invoiceId INTEGER,
    status TEXT DEFAULT 'pending',
    denialReason TEXT,
    submittedAt TEXT
  )`, (err) => { if (err) console.error(err); });

  // Agent Logs
  db.run(`CREATE TABLE IF NOT EXISTS agent_logs (
    id INTEGER PRIMARY KEY,
    agentName TEXT,
    action TEXT,
    details TEXT,
    timestamp TEXT DEFAULT CURRENT_TIMESTAMP
  )`, (err) => { if (err) console.error(err); });
});

module.exports = db;