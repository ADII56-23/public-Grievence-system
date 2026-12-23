# 🏛️ CivicFlow — JanSamadhan AI

### Intelligent Multilingual Public Grievance Redressal, Geo-Routing & Departmental Tracking Platform

CivicFlow (JanSamadhan AI) is a full-stack civic-tech platform designed to simplify communication between citizens and government departments.

It enables citizens to submit public grievances in multiple Indian languages, automatically translates complaints into administrative English, classifies them using AI and Machine Learning, routes them to the appropriate civic department, and provides transparent grievance tracking.

The platform combines **React, Node.js, MongoDB, Python, Scikit-learn, and Generative AI** to create an accessible and intelligent grievance management experience.

---

## ✨ Key Features

### 1. Citizen Portal

- **Guided Grievance Registration:** A four-step complaint submission process covering basic information, location, attachments, and final review.
- **Multilingual Complaint Submission:** Supports complaints written in Hindi, Odia, Punjabi, Bengali, Hinglish, English, and other regional languages.
- **AI Translation:** Converts citizen complaints into formal administrative English while retaining the original submission.
- **Automatic Grievance Classification:** Uses AI and ML to identify complaint categories and urgency levels.
- **Geographical Routing:** Identifies the relevant city or state jurisdiction and routes complaints to the corresponding civic authority.
- **Live Complaint Tracking:** Tracks grievances through four milestones:
  1. Grievance Registered
  2. Assigned to Department
  3. On-Site Inspection
  4. Final Redressal
- **Feedback and Reopening:** Allows citizens to rate resolved complaints and request reopening with a reason and photo proof.
- **Citizen Profile:** Supports profile management, language preferences, notification settings, password updates, and complaint history.

### 2. Authority / Officer Portal

- **Role-Based Access Control (RBAC):** Supports citizen and department-officer accounts.
- **Department Isolation:** Officers access grievances associated with their assigned departments.
- **Grievance Management:** Officers can claim or assign tickets, update statuses, and escalate priorities.
- **Administrative Complaint View:** Displays translated complaint descriptions alongside the original citizen submission.
- **Audit History:** Maintains status updates, official remarks, and resolution history.
- **Department Dashboard:** Provides views for assigned grievances, critical complaints, active department records, and resolution history.

Supported department categories include:

- Electricity Board
- Water Corporation
- Municipal Corporation
- Public Works Department
- Traffic Police
- Pollution Control Board
- Animal Welfare Board
- Urban Development Authority
- Town Planning Authority

### 3. Multilingual AI Civic Assistant

CivicFlow includes a floating chatbot accessible throughout the application.

Key capabilities:

- Understands and responds in the user's preferred language.
- Answers questions about platform functionality.
- Helps users navigate application features.
- Retrieves grievance status using a ticket ID.
- Provides emergency and public-service helpline information.
- Offers contextual navigation suggestions.

### 4. Hybrid AI + Machine Learning Engine

The platform combines a Generative AI service with a dedicated Python machine-learning subsystem.

**Generative AI Layer**
- Uses OpenRouter with `google/gemini-2.5-flash` as the default configurable model.
- Supports multilingual translation.
- Assists with contextual complaint analysis.
- Extracts geographical information for complaint routing.
- Powers conversational chatbot responses.

**Machine Learning Layer**

The Python microservice uses Scikit-learn models for grievance classification and priority prediction.

Technologies and techniques include:

- TF-IDF Vectorization with unigrams and bigrams.
- Calibrated Linear Support Vector Classification (`LinearSVC`).
- Multinomial Naive Bayes.
- Random Forest Classification for priority prediction.
- Joblib for model serialization.

**Fallback Support**

The backend includes local classification and JSON FileStore fallback mechanisms to support operation when external services or the primary database are unavailable, subject to the capabilities of each fallback.

---

## 🏗️ System Architecture

```text
+-------------------------------------------------------------+
|              FRONTEND — React 19 + Vite 8                   |
|                  Tailwind CSS v4                            |
|                                                             |
| Citizen Portal | Officer Dashboard | Chatbot | i18n        |
+-----------------------------+-------------------------------+
                              |
                         Axios REST API
                          JWT Bearer
                              |
                              v
+-------------------------------------------------------------+
|             BACKEND — Node.js + Express.js                  |
|                       Port 5000                             |
|                                                             |
| Authentication | Grievances | Feedback | Chat               |
| AI Orchestration | Department Routing | API Management      |
+-------------+----------------------+------------------------+
              |                      |
              v                      v
+-------------------------+  +-------------------------------+
|     Database Layer      |  |       OpenRouter API           |
|                         |  |                               |
| MongoDB + Mongoose      |  | Translation                   |
| JSON FileStore Fallback|  | Contextual AI Analysis        |
+-------------------------+  | Chatbot                       |
                             +-------------------------------+
              |
              v
+-------------------------------------------------------------+
|                PYTHON ML MICROSERVICE                       |
|                      Flask API                              |
|                       Port 8000                             |
|                                                             |
| TF-IDF | LinearSVC | MultinomialNB | Random Forest          |
+-------------------------------------------------------------+
```

---

## 📁 Project Structure

```text
minnorProject01/
│
├── Backend/
│   ├── config/                 # Database connection and FileStore
│   ├── controllers/            # Authentication, complaints, feedback, chat
│   ├── data/                   # JSON persistence files
│   ├── middleware/             # Authentication and error handling
│   ├── models/                 # Mongoose schemas and repositories
│   ├── routes/                 # REST API routes
│   ├── services/                # AI integration and ML service bridge
│   ├── .env.example             # Environment configuration template
│   ├── package.json
│   └── server.js                # Backend entry point
│
├── Frontend/
│   └── CivicFlow/
│       ├── public/              # Static assets
│       ├── src/
│       │   ├── components/      # Reusable UI components
│       │   ├── context/         # Authentication and language context
│       │   ├── pages/           # Citizen and officer pages
│       │   ├── routes/          # Application routing
│       │   ├── services/        # API integration
│       │   ├── translations/    # Multilingual dictionaries
│       │   └── utils/           # Routing and utility functions
│       ├── package.json
│       └── vite.config.js
│
├── ml_service/
│   ├── dataset/                 # Grievance classification dataset
│   ├── models/                  # Trained model artifacts
│   ├── app.py                   # Flask inference server
│   ├── predict.py               # CLI prediction utility
│   ├── train_model.py           # Model training and evaluation
│   ├── requirements.txt
│   └── README_ML.md
│
├── TECHNOLOGIES.md
└── README.md
```

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite 8, Tailwind CSS v4 |
| Routing | React Router DOM v7 |
| API Communication | Axios |
| Backend | Node.js, Express.js |
| Authentication | JWT, bcryptjs |
| Database | MongoDB, Mongoose |
| Fallback Storage | JSON FileStore |
| Generative AI | OpenRouter API, Gemini 2.5 Flash |
| Machine Learning | Scikit-learn, TF-IDF, LinearSVC, MultinomialNB, Random Forest |
| ML Backend | Python, Flask |
| Model Serialization | Joblib |
| Supporting Libraries | Pandas, NumPy, Lucide React |

---

## 🚀 Getting Started

Follow these steps to run CivicFlow locally.

### Prerequisites

Install the following:

- Node.js and npm
- Python 3.9 or later (for the ML microservice)
- MongoDB (optional if using the supported FileStore fallback)
- OpenRouter API key (for Generative AI functionality)

### 1. Clone the Repository

```bash
git clone https://github.com/ADII56-23/public-Grievence-system.git

cd public-Grievence-system
```

### 2. Configure and Start the Backend

Navigate to the backend directory:

```bash
cd Backend
npm install
```

Create a `.env` file using `.env.example` as a reference.

Example configuration:

```env
PORT=5000
NODE_ENV=development

MONGO_URI=mongodb://127.0.0.1:27017/civicflow

JWT_SECRET=replace_with_a_secure_random_secret

CLIENT_URL=http://localhost:5173

OPENROUTER_API_KEY=your_openrouter_api_key
OPENROUTER_MODEL=google/gemini-2.5-flash
```

Generate a secure JWT secret rather than using the example placeholder.

Start the backend:

```bash
npm run dev
```

The backend should be available at:

`http://localhost:5000`

### 3. Start the Frontend

Open a new terminal:

```bash
cd Frontend/CivicFlow

npm install

npm run dev
```

Open the application:

`http://localhost:5173`

To generate a production build:

```bash
npm run build
```

To preview the production build:

```bash
npm run preview
```

### 4. Run the Python ML Microservice (Optional)

Open another terminal:

```bash
cd ml_service

pip install -r requirements.txt
```

Train the machine-learning models:

```bash
python train_model.py
```

Start the Flask service:

```bash
python app.py
```

The ML microservice should be available at:

`http://127.0.0.1:8000`

Test a prediction using:

```bash
python predict.py --text "Live electric wire sparking on main road"
```

---

## 🌐 Application Routes

| Route | Description | Access |
|---|---|---|
| `/` | Landing page and quick complaint access | Public |
| `/submit` | Four-step grievance submission | Public / Citizen |
| `/track` | Grievance tracking | Public / Citizen |
| `/feedback` | Feedback and grievance reopening | Public / Citizen |
| `/profile` | Profile and account settings | Authenticated |
| `/login` | Login portal | Public |
| `/admin/login` | Officer login | Public |
| `/signup` | Account registration | Public |
| `/admin/signup` | Officer registration | Public |
| `/forgot-password` | Password recovery | Public |
| `/dashboard` | Officer dashboard | Authority |
| `/admin/dashboard` | Administrative dashboard | Authority |
| `/complaint/:id` | Complaint details | Officer / Public |

---

## 🔌 Backend REST API

### Authentication — `/api/auth`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register an account |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/auth/me` | Fetch authenticated user profile |
| PUT | `/api/auth/profile` | Update user profile |
| GET | `/api/auth/demo-users` | Retrieve demo account information |

### Grievances — `/api/complaints`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/complaints` | Retrieve grievances with supported filters |
| GET | `/api/complaints/:id` | Retrieve a specific grievance |
| GET | `/api/complaints/stats/summary` | Retrieve grievance statistics |
| POST | `/api/complaints/ai-analyze` | Analyze and classify a complaint |
| POST | `/api/complaints` | Submit a grievance |
| PUT | `/api/complaints/:id/status` | Update grievance status and related information |
| DELETE | `/api/complaints/:id` | Delete a grievance |

### Feedback — `/api/feedback`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/feedback` | Retrieve feedback |
| POST | `/api/feedback` | Submit citizen feedback |
| PUT | `/api/feedback/:id/acknowledge` | Acknowledge feedback |

### AI Chatbot — `/api/chat`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/chat` | Send a message to the multilingual assistant |

### Health Check

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check backend health and database mode |

---

## 🔐 Demo Accounts

The following accounts are intended for local development and testing only. Their availability depends on the application's demo-user seed data.

| Role | Email / Identifier | Department | Password |
|---|---|---|---|
| Citizen | `citizen@civicflow.gov.in` | Citizen | `password123` |
| Officer | `officer@electricity.gov.in` | Electricity Board | `officer123` |
| Officer | `officer@water.gov.in` | Water Corporation | `officer123` |
| Officer | `officer@pwd.gov.in` | Public Works Department | `officer123` |
| Officer | `officer@bmc.gov.in` | Bhubaneswar Municipal Corporation | `officer123` |

**Security note:** These are demonstration credentials, not production accounts. Change or disable default credentials before deploying the application publicly. Never use these passwords for real accounts.

---

## 🔒 Security Considerations

- Store secrets and API keys in environment variables.
- Never commit `.env` files or real API credentials.
- Generate a unique, strong JWT secret for each deployment.
- Use secure password hashing.
- Protect private API endpoints with appropriate authentication and authorization.
- Configure CORS according to the deployment environment.
- Disable or replace demo accounts before production deployment.

---

## 📚 Additional Documentation

- **[TECHNOLOGIES.md](./TECHNOLOGIES.md)** — Technology stack and architecture reference.
- **[ML Documentation](./ml_service/README_ML.md)** — Machine-learning pipeline, dataset, training, and evaluation.
- **[Frontend Documentation](./Frontend/CivicFlow/TECHNOLOGIES.md)** — Frontend architecture and modules.

---

## 🎯 Project Objective

CivicFlow aims to make public grievance management more accessible, transparent, and efficient by combining multilingual interfaces, AI-assisted complaint processing, machine-learning classification, geographical routing, and department-level tracking.

The project demonstrates the practical integration of **Full-Stack Development, Artificial Intelligence, Machine Learning, REST APIs, and Multilingual User Experience Design** in a real-world civic-tech application.

---

**Developed as a full-stack civic-tech project.**
