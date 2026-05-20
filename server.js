// server.js
const express = require('express');
const path = require('path');
const session = require('express-session');
const bodyParser = require('body-parser');
const db = require('./db');

// Import AI Agents
const SmartSchedulingAgent = require('./agents/SmartSchedulingAgent');
const TreatmentPlanAgent = require('./agents/TreatmentPlanAgent');
const InsuranceClaimsAgent = require('./agents/InsuranceClaimsAgent');
const CommunicationAgent = require('./agents/CommunicationAgent');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  secret: 'dentflow-ai-secret-2026',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 60 * 60 * 1000 } // 1 hour
}));

// Initialize AI Agents
const schedulingAgent = new SmartSchedulingAgent(db);
const treatmentAgent = new TreatmentPlanAgent(db);
const claimsAgent = new InsuranceClaimsAgent(db);
const commAgent = new CommunicationAgent(db);

// ======================
// AUTHENTICATION
// ======================
app.post('/api/login', (req, res) => {
  try {
    const { email, password } = req.body;

    const users = {
      'admin@dentflow.ai': { password: 'admin123', role: 'admin', name: 'Admin User' },
      'dentist@dentflow.ai': { password: 'dent123', role: 'dentist', name: 'Dr. Sarah Chen' },
      'recep@dentflow.ai': { password: 'recep123', role: 'receptionist', name: 'Emma Rodriguez' }
    };

    const user = users[email];

    if (user && user.password === password) {
      req.session.user = {
        email,
        role: user.role,
        name: user.name
      };
      res.json({ success: true, user: req.session.user });
    } else {
      res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
});

app.get('/api/me', (req, res) => {
  if (req.session.user) {
    res.json({ success: true, user: req.session.user });
  } else {
    res.status(401).json({ success: false, message: 'Not authenticated' });
  }
});

app.get('/api/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) console.error(err);
    res.json({ success: true });
  });
});

// ======================
// AI AGENT ENDPOINTS
// ======================
app.post('/api/ai/schedule', async (req, res) => {
  try {
    const { procedureType, preferredDentistId = 1, patientId } = req.body;
    if (!procedureType) {
      return res.status(400).json({ success: false, message: "Procedure type is required" });
    }
    const suggestions = await schedulingAgent.suggestSlots(procedureType, preferredDentistId, patientId);
    res.json({ success: true, suggestions });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/ai/treatment-plan', async (req, res) => {
  try {
    const { patientId, conditions } = req.body;
    if (!conditions || !Array.isArray(conditions)) {
      return res.status(400).json({ success: false, message: "Conditions array is required" });
    }
    const plan = await treatmentAgent.generatePlan(patientId || 1, conditions);
    res.json({ success: true, plan });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/ai/generate-claim', async (req, res) => {
  try {
    const { invoiceId } = req.body;
    if (!invoiceId) {
      return res.status(400).json({ success: false, message: "Invoice ID is required" });
    }
    const claim = await claimsAgent.generateClaim(invoiceId);
    res.json({ success: true, claim });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/ai/send-reminders', async (req, res) => {
  try {
    const result = await commAgent.sendAppointmentReminder();
    res.json({ success: true, result });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ======================
// DASHBOARD & UTILITY
// ======================
app.get('/api/dashboard/stats', (req, res) => {
  try {
    res.json({
      totalPatients: 48,
      todayAppointments: 12,
      pendingClaims: 7,
      activeAgents: 4
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch stats" });
  }
});

app.get('/api/agent-logs', (req, res) => {
  db.all(`SELECT * FROM agent_logs ORDER BY timestamp DESC LIMIT 30`, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
    res.json(rows || []);
  });
});

// ======================
// BASIC CRUD ROUTES (Ready for expansion)
// ======================
app.get('/api/patients', (req, res) => {
  db.all(`SELECT * FROM patients ORDER BY createdAt DESC`, [], (err, rows) => {
    if (err) return res.status(500).json({ success: false, message: err.message });
    res.json({ success: true, data: rows });
  });
});

// ======================
// SERVE FRONTEND PAGES
// ======================
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

app.get('/patients', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'patients.html'));
});

app.get('/appointments', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'appointments.html'));
});

app.get('/charting', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'charting.html'));
});

app.get('/billing', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'billing.html'));
});

// ======================
// SEED SAMPLE DATA
// ======================
function seedDatabase() {
  console.log("🌱 Seeding sample data...");

  db.run(`INSERT OR IGNORE INTO dentists (id, name, specialty) VALUES 
    (1, 'Dr. Sarah Chen', 'General Dentistry'),
    (2, 'Dr. Michael Okoro', 'Endodontics & Oral Surgery')`);

  db.run(`INSERT OR IGNORE INTO patients (id, firstName, lastName, dob, phone, email, medicalHistory, insuranceProvider) 
    VALUES 
    (1, 'Aisha', 'Mohammed', '1995-03-15', '08012345678', 'aisha@example.com', 'No known allergies', 'AXA Mansard'),
    (2, 'Emmanuel', 'Okafor', '1988-07-22', '09098765432', 'emma@example.com', 'Allergic to Penicillin', 'Leadway')`);

  console.log("✅ Sample data seeded successfully!");
}

// Initialize
db.serialize(() => {
  seedDatabase();
  
  // Auto-run Communication Agent reminders every 30 seconds (for demo)
  setInterval(() => {
    commAgent.sendAppointmentReminder().catch(console.error);
  }, 30000);
});

app.listen(PORT, () => {
  console.log(`🚀 DentFlow AI is running at http://localhost:${PORT}`);
  console.log(`📍 Test Accounts:`);
  console.log(`   Admin → admin@dentflow.ai / admin123`);
  console.log(`   Dentist → dentist@dentflow.ai / dent123`);
  console.log(`   Receptionist → recep@dentflow.ai / recep123`);
});