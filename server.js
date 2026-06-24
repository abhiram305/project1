// ════════════════════════════════════════════════
// MediFind Backend — Node.js + Express
// File: backend/server.js
// ════════════════════════════════════════════════

const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'medifind_secret_2024';

// ─── Middleware ───
app.use(cors({ origin: '*', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── MongoDB Connection ───
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/medifind';

mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => {
    console.warn('⚠️  MongoDB not available, using in-memory data:', err.message);
  });

// ════════════════════════════════════════════════
// MONGOOSE SCHEMAS
// ════════════════════════════════════════════════

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const DoctorSchema = new mongoose.Schema({
  name: String, spec: String, phone: String,
  whatsapp: String, availability: { type: String, enum: ['available', 'busy'] },
  location: String, experience: String, rating: Number,
  reviews: Number, fee: String, avatar: String, initials: String, icon: String
});

const User = mongoose.model('User', UserSchema);
const Doctor = mongoose.model('Doctor', DoctorSchema);

// ════════════════════════════════════════════════
// IN-MEMORY FALLBACK DATA
// ════════════════════════════════════════════════

const MOCK_USERS = [
  { id: '1', name: 'Demo User', email: 'demo@medifind.com', password: bcrypt.hashSync('password123', 10) }
];

const MOCK_DOCTORS = [
  { id: '1', name: 'Dr. Priya Sharma', spec: 'General Physician', phone: '+91-9876543210', whatsapp: '919876543210', availability: 'available', location: 'Hyderabad, Telangana', experience: '12 years', rating: 4.9, reviews: 284, fee: '₹500', icon: '🩺' },
  { id: '2', name: 'Dr. Rahul Mehta', spec: 'General Physician', phone: '+91-9876543211', whatsapp: '919876543211', availability: 'busy', location: 'Warangal, Telangana', experience: '8 years', rating: 4.7, reviews: 156, fee: '₹400', icon: '🩺' },
  { id: '3', name: 'Dr. Kavya Reddy', spec: 'Dermatologist', phone: '+91-9876543213', whatsapp: '919876543213', availability: 'available', location: 'Hyderabad, Telangana', experience: '10 years', rating: 4.9, reviews: 421, fee: '₹800', icon: '🔬' },
  { id: '4', name: 'Dr. Vikram Singh', spec: 'Dermatologist', phone: '+91-9876543214', whatsapp: '919876543214', availability: 'available', location: 'Warangal, Telangana', experience: '7 years', rating: 4.6, reviews: 198, fee: '₹700', icon: '🔬' },
  { id: '5', name: 'Dr. Arjun Nair', spec: 'Dentist', phone: '+91-9876543216', whatsapp: '919876543216', availability: 'available', location: 'Hyderabad, Telangana', experience: '9 years', rating: 4.8, reviews: 356, fee: '₹600', icon: '🦷' },
  { id: '6', name: 'Dr. Nisha Agarwal', spec: 'Psychiatrist', phone: '+91-9876543219', whatsapp: '919876543219', availability: 'available', location: 'Hyderabad, Telangana', experience: '16 years', rating: 4.9, reviews: 512, fee: '₹1200', icon: '🧠' },
  { id: '7', name: 'Dr. Ramesh Gupta', spec: 'Orthopedic', phone: '+91-9876543222', whatsapp: '919876543222', availability: 'available', location: 'Hyderabad, Telangana', experience: '20 years', rating: 4.9, reviews: 634, fee: '₹1000', icon: '🦴' },
  { id: '8', name: 'Dr. Sunita Rao', spec: 'Cardiologist', phone: '+91-9876543225', whatsapp: '919876543225', availability: 'available', location: 'Hyderabad, Telangana', experience: '22 years', rating: 5.0, reviews: 789, fee: '₹1500', icon: '❤️' },
  { id: '9', name: 'Dr. Aditya Kumar', spec: 'Neurologist', phone: '+91-9876543228', whatsapp: '919876543228', availability: 'available', location: 'Hyderabad, Telangana', experience: '19 years', rating: 4.9, reviews: 567, fee: '₹1400', icon: '🧬' },
  { id: '10', name: 'Dr. Vinod Sharma', spec: 'Ophthalmologist', phone: '+91-9876543230', whatsapp: '919876543230', availability: 'available', location: 'Hyderabad, Telangana', experience: '13 years', rating: 4.8, reviews: 412, fee: '₹800', icon: '👁️' },
  { id: '11', name: 'Dr. Ganesh Murthy', spec: 'ENT Specialist', phone: '+91-9876543232', whatsapp: '919876543232', availability: 'available', location: 'Hyderabad, Telangana', experience: '11 years', rating: 4.7, reviews: 298, fee: '₹700', icon: '👂' },
  { id: '12', name: 'Dr. Pooja Malhotra', spec: 'Gynecologist', phone: '+91-9876543234', whatsapp: '919876543234', availability: 'available', location: 'Hyderabad, Telangana', experience: '17 years', rating: 4.9, reviews: 623, fee: '₹1100', icon: '🌸' },
];

// ════════════════════════════════════════════════
// AUTH MIDDLEWARE
// ════════════════════════════════════════════════

function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// ════════════════════════════════════════════════
// AI CLASSIFICATION ENGINE
// ════════════════════════════════════════════════

const AI_RULES = [
  { specialist: 'Cardiologist', icon: '❤️', keywords: ['chest pain','heart','palpitation','shortness of breath','breathless','cardiac','irregular heartbeat','hypertension','blood pressure','tightness chest'], confidence: 'High' },
  { specialist: 'Neurologist', icon: '🧬', keywords: ['headache','migraine','seizure','dizziness','vertigo','numbness','tingling','memory loss','confusion','tremor','stroke','paralysis','fainting'], confidence: 'High' },
  { specialist: 'Dermatologist', icon: '🔬', keywords: ['skin','rash','acne','eczema','psoriasis','itching','itchy','hives','blisters','spots','pimple','dry skin','hair loss','nail','sunburn','scaling'], confidence: 'High' },
  { specialist: 'Dentist', icon: '🦷', keywords: ['tooth','teeth','dental','gum','jaw','oral','cavity','toothache','bleeding gums','mouth pain','wisdom tooth','sensitivity teeth'], confidence: 'High' },
  { specialist: 'Psychiatrist', icon: '🧠', keywords: ['anxiety','depression','stress','mental','sad','hopeless','panic','insomnia','sleep','mood','bipolar','ocd','phobia','trauma'], confidence: 'High' },
  { specialist: 'Orthopedic', icon: '🦴', keywords: ['bone','joint','back pain','knee','shoulder','fracture','arthritis','spine','hip','muscle pain','stiffness','swollen joint','ligament'], confidence: 'High' },
  { specialist: 'Ophthalmologist', icon: '👁️', keywords: ['eye','vision','blurry','sight','glasses','eye pain','red eye','double vision','cataract','glaucoma'], confidence: 'High' },
  { specialist: 'ENT Specialist', icon: '👂', keywords: ['ear','nose','throat','hearing','sore throat','tonsil','sinusitis','nasal','congestion','runny nose','sneezing','hoarse voice','earache','tinnitus'], confidence: 'High' },
  { specialist: 'Gynecologist', icon: '🌸', keywords: ['period','menstrual','pregnancy','female','vaginal','ovary','uterus','pcos','hormonal','fertility','breast pain','menopause'], confidence: 'High' },
  { specialist: 'General Physician', icon: '🩺', keywords: ['fever','cold','cough','flu','body ache','fatigue','weakness','nausea','vomiting','diarrhea','stomach','tiredness'], confidence: 'Moderate' },
];

const EMERGENCY_KEYWORDS = ['severe','bleeding','unconscious','faint','heart attack','stroke','can\'t breathe','choking','suicide','overdose','poisoning','paralysis','crushing pain'];

function classifySymptoms(text) {
  const lower = text.toLowerCase();
  const isEmergency = EMERGENCY_KEYWORDS.some(kw => lower.includes(kw));

  const scored = AI_RULES.map(rule => ({
    ...rule,
    score: rule.keywords.filter(kw => lower.includes(kw)).length
  })).sort((a, b) => b.score - a.score);

  const best = scored[0].score > 0 ? scored[0] : AI_RULES[AI_RULES.length - 1];
  return { specialist: best.specialist, icon: best.icon, confidence: best.confidence, isEmergency };
}

// ════════════════════════════════════════════════
// ROUTES
// ════════════════════════════════════════════════

// Health check
app.get('/', (req, res) => {
  res.json({ status: '🏥 MediFind API Running', version: '1.0.0', endpoints: ['/auth/signup', '/auth/login', '/analyze', '/doctors'] });
});

// ─── POST /auth/signup ───
app.post('/auth/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'All fields required' });
    if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });

    const hashed = await bcrypt.hash(password, 10);

    try {
      const user = new User({ name, email, password: hashed });
      await user.save();
      const token = jwt.sign({ id: user._id, name, email }, JWT_SECRET, { expiresIn: '7d' });
      return res.status(201).json({ message: 'Account created', token, user: { id: user._id, name, email } });
    } catch (dbErr) {
      // Fallback: in-memory
      if (MOCK_USERS.find(u => u.email === email)) return res.status(409).json({ error: 'Email already exists' });
      const newUser = { id: String(MOCK_USERS.length + 1), name, email, password: hashed };
      MOCK_USERS.push(newUser);
      const token = jwt.sign({ id: newUser.id, name, email }, JWT_SECRET, { expiresIn: '7d' });
      return res.status(201).json({ message: 'Account created (in-memory)', token, user: { id: newUser.id, name, email } });
    }
  } catch (err) {
    res.status(500).json({ error: 'Server error: ' + err.message });
  }
});

// ─── POST /auth/login ───
app.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'All fields required' });

    let user, passwordMatch;
    try {
      user = await User.findOne({ email });
      if (user) { passwordMatch = await bcrypt.compare(password, user.password); }
    } catch {}

    if (!user) {
      user = MOCK_USERS.find(u => u.email === email);
      if (user) passwordMatch = await bcrypt.compare(password, user.password);
    }

    if (!user || !passwordMatch) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: user._id || user.id, name: user.name, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ message: 'Login successful', token, user: { id: user._id || user.id, name: user.name, email: user.email } });
  } catch (err) {
    res.status(500).json({ error: 'Server error: ' + err.message });
  }
});

// ─── POST /analyze ───
app.post('/analyze', authMiddleware, (req, res) => {
  try {
    const { symptoms } = req.body;
    if (!symptoms) return res.status(400).json({ error: 'Symptoms text is required' });

    const result = classifySymptoms(symptoms);
    res.json({
      success: true,
      specialist: result.specialist,
      icon: result.icon,
      confidence: result.confidence,
      isEmergency: result.isEmergency,
      message: `Based on your symptoms, you may need a ${result.specialist}`,
      emergencyMessage: result.isEmergency ? '⚠️ EMERGENCY: Call 108 / 112 immediately!' : null
    });
  } catch (err) {
    res.status(500).json({ error: 'Analysis failed: ' + err.message });
  }
});

// ─── GET /doctors ───
app.get('/doctors', authMiddleware, async (req, res) => {
  try {
    const { spec, availability, search } = req.query;
    let doctors;

    try {
      const query = {};
      if (spec) query.spec = spec;
      if (availability) query.availability = availability;
      doctors = await Doctor.find(query);
      if (doctors.length === 0) throw new Error('Empty DB, use mock');
    } catch {
      doctors = MOCK_DOCTORS;
    }

    let result = doctors;
    if (spec) result = result.filter(d => d.spec === spec);
    if (availability) result = result.filter(d => d.availability === availability);
    if (search) {
      const s = search.toLowerCase();
      result = result.filter(d => d.name.toLowerCase().includes(s) || d.location.toLowerCase().includes(s));
    }

    res.json({ success: true, count: result.length, doctors: result });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch doctors: ' + err.message });
  }
});

// ─── GET /doctors/specializations ───
app.get('/doctors/specializations', authMiddleware, async (req, res) => {
  const specs = [...new Set(MOCK_DOCTORS.map(d => d.spec))].sort();
  res.json({ specializations: specs });
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🏥 MediFind API running at http://localhost:${PORT}`);
  console.log(`📋 Endpoints:\n  POST /auth/signup\n  POST /auth/login\n  POST /analyze\n  GET  /doctors\n`);
});

module.exports = app;
