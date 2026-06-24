# 🏥 MediFind — Doctor Directory

A full-stack AI-powered doctor discovery platform.

---

## 📁 Folder Structure

```
doctors-directory/
├── index.html              ← Complete frontend (open directly in browser)
├── backend/
│   ├── server.js           ← Node.js + Express API
│   └── package.json
└── README.md
```

---

## 🚀 Quick Start (Frontend Only — No Backend Needed)

Just open `index.html` in any modern browser. Everything works standalone.

**Demo Credentials:**
- Email: `demo@medifind.com`
- Password: `password123`

---

## ⚙️ Backend Setup (Optional)

### Prerequisites
- Node.js v18+
- MongoDB (optional — falls back to in-memory data)

### Steps

```bash
# 1. Navigate to backend folder
cd backend

# 2. Install dependencies
npm install

# 3. Start the server
npm start
# OR for development with auto-reload:
npm run dev
```

Server runs at: `http://localhost:5000`

---

## 🔌 API Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/auth/signup` | No | Register new user |
| POST | `/auth/login` | No | Login with email/password |
| POST | `/analyze` | JWT | Analyze symptoms → get specialist |
| GET | `/doctors` | JWT | Get all doctors |
| GET | `/doctors?spec=Cardiologist` | JWT | Filter by specialization |
| GET | `/doctors?availability=available` | JWT | Filter by availability |
| GET | `/doctors/specializations` | JWT | List all specializations |

### Example API Calls

**Signup:**
```bash
curl -X POST http://localhost:5000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@test.com","password":"pass123"}'
```

**Login:**
```bash
curl -X POST http://localhost:5000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@medifind.com","password":"password123"}'
```

**Analyze Symptoms:**
```bash
curl -X POST http://localhost:5000/analyze \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"symptoms":"I have severe chest pain and shortness of breath"}'
```

**Get Doctors:**
```bash
curl http://localhost:5000/doctors?spec=Cardiologist \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## 🤖 AI Classification Logic

The AI engine uses keyword matching across 10 medical specializations:

| Specialization | Sample Keywords |
|----------------|-----------------|
| Cardiologist | chest pain, heart, palpitation, breathless |
| Neurologist | headache, migraine, seizure, dizziness |
| Dermatologist | skin, rash, acne, eczema, itching |
| Dentist | tooth, gum, dental, cavity, toothache |
| Psychiatrist | anxiety, depression, stress, insomnia |
| Orthopedic | bone, joint, back pain, fracture, arthritis |
| Ophthalmologist | eye, vision, blurry, cataract |
| ENT Specialist | ear, nose, throat, sore throat, sinusitis |
| Gynecologist | period, menstrual, pregnancy, pcos |
| General Physician | fever, cold, cough, fatigue, nausea |

**Emergency detection:** Words like `severe`, `bleeding`, `unconscious`, `stroke`, `heart attack` trigger an emergency banner.

---

## 🔮 Claude AI Integration (Real API — Future Upgrade)

To replace the mock AI with real Claude API, update `backend/server.js`:

```javascript
const Anthropic = require('@anthropic-ai/sdk');
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

async function classifyWithClaude(symptoms) {
  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 200,
    messages: [{
      role: 'user',
      content: `You are a medical triage assistant. Based on these symptoms, respond ONLY with JSON:
      {"specialist": "...", "icon": "...", "confidence": "High/Moderate", "reason": "..."}
      Symptoms: ${symptoms}`
    }]
  });
  return JSON.parse(response.content[0].text);
}
```

---

## 🗄️ Database Schema (MongoDB)

```javascript
// User
{ name: String, email: String (unique), password: String (hashed), createdAt: Date }

// Doctor
{ name, spec, phone, whatsapp, availability, location, experience, rating, reviews, fee, icon }
```

---

## 📱 Features

- ✅ Email/Password Authentication (JWT)
- ✅ AI Symptom Classification (10 specializations)
- ✅ Emergency detection & alert
- ✅ 26 sample doctors with full profiles
- ✅ Call & WhatsApp direct links
- ✅ Appointment booking (mock)
- ✅ Search, filter by spec & availability
- ✅ Mobile responsive
- ✅ Dark theme with animated background
- ✅ Session persistence (sessionStorage)
- ✅ Quick symptom chips
- ✅ Loading spinner
- ✅ Toast notifications
