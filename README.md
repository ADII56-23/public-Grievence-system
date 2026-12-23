# 🏛️ CivicFlow (JanSamadhan AI)

**Intelligent Multilingual Public Grievance Redressal, Geo-Routing & Departmental Tracking Web Platform**

CivicFlow (JanSamadhan AI) is a full-stack civic-tech platform designed to bridge the gap between citizens and municipal/state government departments. Citizens can submit grievances in **any Indian language or Hinglish**, have them automatically translated into formal administrative English, classified by urgency and category using a **Hybrid AI + Machine Learning (Scikit-Learn) pipeline**, geo-routed to the exact local civic body, tracked live across a 4-stage timeline, and reviewed or reopened with photo proof.

---

## ✨ Key Features (Web Application)

### 1. Citizen Portal
- **4-Step Grievance Registration (`/submit`)**: Guided workflow (*Basic Info → Location → Attachments → Review & Submit*) supporting photos/documents and urgency levels (`Normal`, `Medium`, `High`, `Urgent`).
- **Multilingual AI Translation & Auto-Triage (`JanSamadhan AI`)**:
  - Accepts complaints written in **Hindi, Odia, Punjabi, Bengali, Hinglish, English**, or any regional language.
  - Translates citizen descriptions into formal English for official administrative records while preserving the original citizen submission.
  - **Dynamic Geo-Routing**: Extracts city/state jurisdiction from complaint text or address (e.g., *Jalandhar, Punjab* → `Municipal Corporation Jalandhar (MCJ)` with `PB-MCJ-2026-XXXX` ID; *Bhubaneswar, Odisha* → `Bhubaneswar Municipal Corporation (BMC)` with `OD-BMC-2026-XXXX`).
- **Live 4-Milestone Tracking (`/track`)**: Real-time visual stepper (*Grievance Registered → Assigned to Department → On-Site Inspection → Final Redressal*), priority badges, assigned officer contact details, and chronological status logs.
- **Standalone Citizen Feedback & Reopen Flow (`/feedback`)**:
  - Displays user-filed complaints for feedback and star ratings (1–5 stars).
  - Allows dissatisfied citizens to **reopen a resolved grievance with photo proof** and reason directly from the feedback page.
- **Citizen Profile (`/profile`)**: Manage personal details, language preferences, notification settings, security/password updates, and personal complaint history.
- **12 Indian Languages UI (i18n)**: Supports English (`en`), Odia (`or`), Hindi (`hi`), Bengali (`bn`), Telugu (`te`), Marathi (`mr`), Tamil (`ta`), Kannada (`kn`), Malayalam (`ml`), Gujarati (`gu`), Punjabi (`pa`), and Urdu (`ur`).

### 2. Authority / Officer Portal
- **Department-Specific Officer Login (`/login` & `/admin/login`)**: Supports Role-Based Access Control (RBAC) for citizens and department officers using Official Email ID or Employee/Officer ID across departments (Electricity Board, Water Corporation, Municipal Corporation, Public Works Department, Traffic Police, Pollution Control Board, Animal Welfare Board, Urban Development Authority, Town Planning Authority).
- **Officer Redressal & Authority Desk (`/dashboard` & `/admin/dashboard`)**:
  - **Department Isolation**: Automatically filters grievances belonging to the logged-in officer's assigned department.
  - **Official English View + Original Voice Badge**: Displays the translated administrative English ticket alongside the citizen's original-language text badge for clarity.
  - **Triage & Action Controls**: Claim/assign tickets, update status (`Pending`, `Under Review`, `In Progress`, `Resolved`), escalate priority levels, and append official audit remarks.
  - **Views & Audit Trails**: *Assigned Grievances*, *Critical Complaints (24h SLA)*, *Active Department*, *Update Status History*, *Resolution History*, and *All Tickets*.

### 3. 24/7 Multilingual AI Civic Assistant
- **Floating Chatbot (`Chatbot.jsx`)**: Accessible across all routes on the website.
- Understands and replies in the user's preferred language, answers portal questions, looks up live grievance ticket status by ID, provides emergency helpline numbers (`112`, `1913`, `1912`, `1929`, `181`, `1098`), and offers quick navigation action links.

### 4. Hybrid AI + Machine Learning Classification Engine
- **Generative LLM Layer (`Backend/services/aiService.js`)**: Uses OpenRouter (`google/gemini-2.5-flash` by default) for accurate cross-lingual translation, contextual reasoning, geo-location extraction, and conversational chat.
- **Dedicated Python ML Pipeline (`ml_service/`)**:
  - Trained on `ml_service/dataset/civic_grievances_dataset.csv` using **TF-IDF Vectorization (unigrams + bigrams)**, **Calibrated `LinearSVC`**, `MultinomialNB`, and `RandomForestClassifier` (for priority/urgency prediction).
  - Exposed via a local REST microservice (`http://127.0.0.1:8000/predict`) with serialized `.pkl` models (`joblib`).
- **Zero-Downtime Fallback (`Backend/services/mlService.js`)**: Automatically switches to an embedded Node.js TF-IDF/heuristic classifier and resilient JSON FileStore (`Backend/data/*.json`) if MongoDB, OpenRouter, or the Python ML service is offline.

---

## 🏗️ System Architecture

```text
+-------------------------------------------------------------------------+
|                    FRONTEND — React 19 + Vite 8 + Tailwind v4           |
|  • Citizen Views: /, /submit, /track, /feedback, /profile               |
|  • Officer Desk : /dashboard, /admin/dashboard, /complaint/:id          |
|  • Auth & Tools : /login, /signup, /forgot-password, Chatbot, i18n      |
+-------------------------------------------------------------------------+
                                     │
                        Axios REST API (JWT Bearer)
                                     ▼
+-------------------------------------------------------------------------+
|                    BACKEND — Node.js + Express REST API (:5000)         |
|  • /api/auth       (Register, Login, JWT Profile, Demo Users)           |
|  • /api/complaints (Submit, AI Triage, Status/Priority Update, Stats)   |
|  • /api/feedback   (Ratings, Comments, Officer Acknowledgement)         |
|  • /api/chat       (Multilingual Civic Assistant)                       |
+-------------------------------------------------------------------------+
         │                               │                        │
         ▼                               ▼                        ▼
+--------------------+     +--------------------------+   +---------------+
|  Database Layer    |     |    OpenRouter LLM API    |   | Python ML API |
| • MongoDB/Mongoose |     | • Translation to English |   |  (:8000)      |
| • JSON FileStore   |     | • Geo-Routing & Chatbot  |   | • TF-IDF      |
|   Fallback         |     |                          |   | • LinearSVC   |
+--------------------+     +--------------------------+   | • RandomForest|
                                                          +---------------+
```

---

## 📁 Project Structure

```text
minnorProject01/
├── Backend/                        # Express.js REST API & AI/ML Orchestrator
│   ├── config/                     # MongoDB connector, JSON FileStore & seed data
│   ├── controllers/                # auth, complaint, feedback, chat controllers
│   ├── data/                       # Resilient JSON persistence (users, complaints, feedback)
│   ├── middleware/                 # JWT auth guards & error handlers
│   ├── models/                     # Mongoose schemas + dual-mode repositories
│   ├── routes/                     # /api/auth, /api/complaints, /api/feedback, /api/chat
│   ├── services/                   # aiService.js (OpenRouter) & mlService.js (ML bridge)
│   ├── .env.example                # Environment variable template
│   ├── package.json
│   └── server.js                   # Express server entry point (Port 5000)
│
├── Frontend/CivicFlow/             # React 19 SPA (Vite 8 + Tailwind CSS v4)
│   ├── public/                     # Static assets
│   ├── src/
│   │   ├── components/             # Navbar, Footer, Sidebar, Chatbot, Auth modals, ErrorBoundary
│   │   ├── context/                # AuthContext.jsx & LanguageContext.jsx
│   │   ├── pages/                  # Home, Auth, Citizen (Submit/Track/Feedback/Profile), Officer
│   │   ├── routes/                 # AppRoutes.jsx (client-side routes)
│   │   ├── services/               # api.js (Axios client with localStorage fallback)
│   │   ├── translations/           # Native dictionaries for 12 Indian languages
│   │   └── utils/                  # departmentRouting.js & complaint normalization helpers
│   ├── package.json
│   └── vite.config.js
│
├── ml_service/                     # Python Scikit-Learn Classification Subsystem
│   ├── dataset/                    # civic_grievances_dataset.csv
│   ├── models/                     # Serialized .pkl models & model_metadata.json
│   ├── app.py                      # Flask/HTTP inference server (Port 8000)
│   ├── predict.py                  # CLI inference tool
│   ├── train_model.py              # Training, benchmark comparison & evaluation script
│   ├── requirements.txt            # Python ML dependencies
│   └── README_ML.md                # Detailed ML methodology & viva documentation
│
├── TECHNOLOGIES.md                 # Detailed stack and architecture reference
└── README.md                       # Root documentation (this file)
```

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, Tailwind CSS v4, React Router DOM v7, Axios, Lucide React |
| **Backend** | Node.js, Express.js 4, JWT (`jsonwebtoken`), `bcryptjs`, `cors`, `morgan`, `dotenv` |
| **Database** | MongoDB + Mongoose 8 (Primary) & JSON FileStore (`Backend/data/*.json` Offline Fallback) |
| **AI & Translation** | OpenRouter API (`google/gemini-2.5-flash` configurable via `.env`) |
| **Machine Learning** | Python, Scikit-Learn (`TfidfVectorizer`, `LinearSVC`, `MultinomialNB`, `RandomForestClassifier`), Pandas, NumPy, Joblib, Flask |

---

## 🚀 Getting Started (How to Run the Website)

### Prerequisites
- **Node.js** (v18+ / v22+ recommended) and **npm**
- **MongoDB** (Optional — backend runs seamlessly in Resilient FileStore mode if MongoDB is not running)
- **Python 3.9+** (Optional — only needed if running the local Scikit-Learn microservice)

---

### Step 1: Configure & Start the Backend (`http://localhost:5000`)

1. Navigate to the `Backend` directory and install dependencies:
   ```bash
   cd Backend
   npm install
   ```
2. Create a `.env` file based on `.env.example`:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGO_URI=mongodb://127.0.0.1:27017/civicflow
   JWT_SECRET=civicflow_super_secret_jwt_key_2026
   CLIENT_URL=http://localhost:5173
   OPENROUTER_API_KEY=your_openrouter_api_key_here
   OPENROUTER_MODEL=google/gemini-2.5-flash
   ```
   > **Note:** Never commit real API keys to version control. Without `OPENROUTER_API_KEY`, the backend automatically uses the local ML/heuristic fallback engine.
3. Start the backend server:
   ```bash
   npm run dev
   ```
   *(Or `npm start` for production mode.)*

---

### Step 2: Start the Frontend (`http://localhost:5173`)

Open a new terminal window:
```bash
cd Frontend/CivicFlow
npm install
npm run dev
```
Open **[http://localhost:5173](http://localhost:5173)** in your browser.

To create a production build:
```bash
npm run build
npm run preview
```

---

### Step 3: (Optional) Train & Run the Python ML Microservice (`http://127.0.0.1:8000`)

Open a third terminal window if you want the Node.js backend to query the live Python Scikit-Learn model:
```bash
cd ml_service
pip install -r requirements.txt
python train_model.py
python app.py
```
To test CLI predictions directly:
```bash
python predict.py --text "Live electric wire sparking on main road"
```

---

## 🌐 Website Routes & Navigation

| Route | Component | Access | Description |
| :--- | :--- | :--- | :--- |
| `/` | `Home` | Public | Landing portal, quick grievance registration & tracking search |
| `/submit` | `SubmitComplaint` | Public / Citizen | 4-step grievance lodging with AI translation, geo-routing & attachments |
| `/track` | `TrackComplaint` | Public / Citizen | Search by Ticket ID & inspect 4-stage progress timeline |
| `/feedback` | `Feedback` | Public / Citizen | Rate resolved grievances & reopen unsolved complaints with photo proof |
| `/profile` | `Profile` | Authenticated | Profile settings, security, notifications & personal complaint history |
| `/login` | `Login` | Public | Unified Citizen & Authority/Officer login portal |
| `/admin/login` | `Login` | Public | Direct Authority/Officer login portal |
| `/signup`, `/admin/signup` | `Signup` | Public | Citizen & Officer account registration |
| `/forgot-password` | `ForgotPassword` | Public | Password recovery flow |
| `/dashboard`, `/admin/dashboard` | `Dashboard` | Authority Only | Department-isolated officer desk, triage, status/priority updates & logs |
| `/complaint/:id` | `ComplaintDetails` | Officer / Public | Detailed complaint inspection view |

---

## 🔌 Backend REST API Endpoints

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register citizen or authority officer account
- `POST /api/auth/login` — Authenticate with Email / Mobile / Employee ID & Password
- `GET /api/auth/me` — Fetch logged-in user profile *(Protected)*
- `PUT /api/auth/profile` — Update user profile *(Protected)*
- `GET /api/auth/demo-users` — List pre-seeded demo credentials

### Grievances (`/api/complaints`)
- `GET /api/complaints` — List grievances (supports filtering by `department`, `status`, `citizenId`, `search`)
- `GET /api/complaints/:id` — Fetch single grievance by Ticket ID
- `GET /api/complaints/stats/summary` — Aggregated counts (total, pending, resolved, urgent/critical)
- `POST /api/complaints/ai-analyze` — Pre-submission AI translation, geo-routing & classification
- `POST /api/complaints` — Submit new grievance
- `PUT /api/complaints/:id/status` — Update status, priority, assigned officer, timeline & audit remark
- `DELETE /api/complaints/:id` — Remove grievance *(Protected)*

### Feedback (`/api/feedback`)
- `GET /api/feedback` — Fetch submitted citizen feedback
- `POST /api/feedback` — Submit citizen satisfaction rating & review
- `PUT /api/feedback/:id/acknowledge` — Officer acknowledgment of citizen feedback

### AI Chatbot (`/api/chat`)
- `POST /api/chat` — Multilingual conversational assistant with portal navigation hints

### Health Check
- `GET /api/health` — Returns backend uptime and database mode (`MongoDB Online` or `FileStore Resilient Mode`)

---

## 🔐 Demo Accounts (For Testing)

| Role | Email / Identifier | Employee ID | Department | Password |
| :--- | :--- | :--- | :--- | :--- |
| **Citizen** | `citizen@civicflow.gov.in` | — | — | `password123` |
| **Officer (Electricity)** | `officer@electricity.gov.in` | `ELEC-ENG-2026` | Electricity Board | `officer123` |
| **Officer (Water)** | `officer@water.gov.in` | `WAT-ENG-2026` | Water Corporation | `officer123` |
| **Officer (Roads/PWD)** | `officer@pwd.gov.in` | `PWD-ENG-2026` | Public Works Department | `officer123` |
| **Officer (BMC)** | `officer@bmc.gov.in` | `BMC-ENG-2024` | Bhubaneswar Municipal Corporation (BMC) | `officer123` |

---

## 📚 Additional Documentation
- **[TECHNOLOGIES.md](./TECHNOLOGIES.md)** — Full technical stack breakdown & schema details
- **[ml_service/README_ML.md](./ml_service/README_ML.md)** — ML pipeline architecture, dataset structure & model evaluation metrics
- **[Frontend/CivicFlow/TECHNOLOGIES.md](./Frontend/CivicFlow/TECHNOLOGIES.md)** — Frontend architecture & module details
