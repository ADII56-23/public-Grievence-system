# 🏛️ Technologies Used in CivicFlow (JanSamadhan AI)

> **CivicFlow (JanSamadhan AI)** is an intelligent, multi-lingual, citizen-centric Public Grievance Redressal and Departmental Tracking System built on a modern **MERN Stack (MongoDB, Express, React, Node.js)** inspired by the administrative portal standards of the **Government of Odisha**.

This document provides a comprehensive technical overview of all technologies, backend servers, databases, architectural patterns, and development tools utilized across the entire project.

---

## 📑 Table of Contents
1. [Full-Stack Architecture Overview](#1-full-stack-architecture-overview)
2. [Backend & REST API Engine](#2-backend--rest-api-engine)
3. [Database & Persistence Layer (MongoDB & Resilient File-Store)](#3-database--persistence-layer)
4. [Core Frontend & Runtime](#4-core-frontend--runtime)
5. [Styling & UI Design System](#5-styling--ui-design-system)
6. [Routing & Navigation](#6-routing--navigation)
7. [State Management & Networking](#7-state-management--networking)
8. [Internationalization & Localization (i18n)](#8-internationalization--localization-i18n)
9. [AI Chatbot & Interactive Civic Assistant](#9-ai-chatbot--interactive-civic-assistant)
10. [Machine Learning & Natural Language Processing Subsystem](#10-machine-learning--natural-language-processing-subsystem)
11. [Security, Authentication & Role-Based Access Control](#11-security-authentication--role-based-access-control)
12. [Summary Table of Technologies & Versions](#12-summary-table-of-technologies--versions)

---

## 1. Full-Stack Architecture Overview

CivicFlow uses a decoupled **MERN architecture**:
- **Frontend Client (`Frontend/CivicFlow`)**: React 19 SPA bundled with Vite 8 and styled with Tailwind CSS v4.
- **Backend API (`Backend/`)**: Production-ready Express.js REST API with JWT authentication, role guards, and modular MVC controllers.
- **Database Layer**: MongoDB via Mongoose with an integrated file-store fallback engine ensuring 100% uptime during presentations or offline reviews.

```
+-----------------------------------------------------------------------------------+
|                           REACT 19 FRONTEND CLIENT                                |
|  - Citizen Portal (/submit, /track, /profile)                                     |
|  - Authority Desk (/dashboard, /complaints)                                       |
|  - Multi-Lingual Engine (12 Indian Languages) & AI Assistant Chatbot             |
+-----------------------------------------------------------------------------------+
                                         │
                         HTTP REST / Axios (JWT Bearer)
                                         ▼
+-----------------------------------------------------------------------------------+
|                            NODE.JS + EXPRESS BACKEND                              |
|  - /api/auth       (Register, Login, JWT, Profile, Role Guards)                   |
|  - /api/complaints (CRUD, Department Routing, 4-Stage Timeline Sync, Stats)       |
|  - /api/feedback   (Citizen Ratings, Star Audits, Officer Remarks)                |
+-----------------------------------------------------------------------------------+
                                         │
                     ┌───────────────────┴───────────────────┐
                     ▼                                       ▼
+---------------------------------------+   +---------------------------------------+
|          MONGODB (Active Mode)        |   |      RESILIENT JSON FILE-STORE        |
|  - Mongoose Schemas & Indexing        |   |  - Automatic offline fallback         |
|  - Collections: Users, Complaints,    |   |  - Persisted in Backend/data/*.json   |
|    Feedback                           |   |  - 0% crash risk during viva/demos    |
+---------------------------------------+   +---------------------------------------+
```

---

## 2. Backend & REST API Engine

| Technology | Version | Purpose in Project |
| :--- | :--- | :--- |
| **Node.js** | `v22.x` | High-performance, asynchronous JavaScript runtime executing the backend server. |
| **Express.js** | `^4.21.2` | Fast, unopinionated, minimalist web framework providing routing, middleware chaining, and JSON REST endpoints. |
| **JSON Web Tokens (`jsonwebtoken`)** | `^9.0.2` | Stateless cryptographic token generation (`jwt.sign`) and verification (`jwt.verify`) for secure session management. |
| **bcryptjs** | `^2.4.3` | Optimized password hashing algorithm with salt generation to securely store citizen and authority credentials. |
| **CORS (`cors`)** | `^2.8.5` | Cross-Origin Resource Sharing middleware enabling secure cross-origin communication between Vite (`:5173`) and Express (`:5000`). |
| **Morgan (`morgan`)** | `^1.10.0` | HTTP request logger middleware for logging incoming requests and response latency in development. |
| **Dotenv (`dotenv`)** | `^16.4.7` | Zero-dependency module that loads sensitive environment variables from `.env` into `process.env`. |
| **Nodemon** | `^3.1.9` | Developer utility that automatically monitors file changes in the backend and restarts the server. |

### REST API Endpoints

#### Authentication (`/api/auth`)
- `POST /api/auth/register` – Citizen or authority registration with bcrypt hashing
- `POST /api/auth/login` – Login with email/mobile and password, returns signed JWT token
- `GET /api/auth/me` – Retrieve authenticated user session details
- `PUT /api/auth/profile` – Update address, phone, emergency contact, or designation
- `GET /api/auth/demo-users` – Pre-seeded verified demo accounts for quick testing

#### Grievance Complaints (`/api/complaints`)
- `GET /api/complaints` – Query complaints (filters: `department`, `status`, `citizenId`, `search`)
- `GET /api/complaints/:id` – Fetch complaint details by tracking ID (e.g. `OD-BMC-2026-9281`)
- `GET /api/complaints/stats/summary` – Aggregated statistics (total, pending, resolved, critical SLA)
- `POST /api/complaints` – Register grievance with automatic department classification
- `PUT /api/complaints/:id/status` – Update redressal status, sync 4-stage timeline, and append officer audit trail
- `DELETE /api/complaints/:id` – Administrative complaint removal

#### Feedback & Audit (`/api/feedback`)
- `GET /api/feedback` – Query public satisfaction feedback (filter by department or complaint)
- `POST /api/feedback` – Citizen submits rating (1-5 stars) and comments on resolved grievances
- `PUT /api/feedback/:id/acknowledge` – Authority officer officially reviews and acknowledges feedback

---

## 3. Database & Persistence Layer

| Technology | Layer | Purpose in Project |
| :--- | :--- | :--- |
| **MongoDB** | Primary Database | NoSQL document-oriented database storing flexible JSON-like documents with schemas, indexing, and high-speed queries. |
| **Mongoose** | ODM (Object Data Modeling) | `^8.9.2` — Elegant schema definitions, model validations, data casting, and type enforcement. |
| **Dual-Mode Resilient Storage** | Architecture | Automatically connects to MongoDB when online; automatically switches to an internal file store (`Backend/data/*.json`) if the MongoDB service is offline, ensuring zero disruption. |
| **Web Storage API (`localStorage`)** | Frontend Cache | Client-side persistent cache for immediate UI rendering and offline browsing. |

### Data Schemas:
1. **User Schema**: `fullName`, `email`, `mobile`, `password` (bcrypt), `role` (`citizen` | `authority`), `citizenId`, `employeeId`, `department`, `designation`, `address`, `city`, `pincode`.
2. **Complaint Schema**: `complaintId` (Govt format), `title`, `description`, `category`, `department`, `priority` (`Critical` | `High` | `Medium` | `Low`), `status`, `citizen` object, `assignedOfficer`, `timeline` (4 synchronized stages), `statusHistory`, `location`.
3. **Feedback Schema**: `complaintId`, `citizenName`, `department`, `rating` (1-5), `comment`, `resolutionSatisfaction`, `acknowledgedByOfficer`, `officerRemark`.

---

## 4. Core Frontend & Runtime

| Technology | Version | Purpose in Project |
| :--- | :--- | :--- |
| **React** | `^19.2.8` | Core frontend library for building declarative, component-driven user interfaces. Utilizes modern React 19 hooks and concurrent rendering. |
| **React DOM** | `^19.2.8` | Entry point to the DOM and server renderers for React on the web. |
| **Vite** | `^8.2.0` | Next-generation frontend tooling and build server with instant Hot Module Replacement (HMR). |
| **JavaScript (ES2023+ / ESM)** | Standard | Modern ECMAScript Modules (`import`/`export`), async/await, and object destructuring. |

---

## 5. Styling & UI Design System

| Technology | Version | Purpose in Project |
| :--- | :--- | :--- |
| **Tailwind CSS v4** | `^4.3.3` | Modern utility-first CSS framework delivering high performance and atomic styling. |
| **@tailwindcss/vite** | `^4.3.3` | Official Vite plugin for Tailwind CSS v4, enabling seamless native compilation. |
| **Lucide React** | `^1.28.0` | Consistent icon library providing iconography across citizen tracking, officer desk, and action buttons. |
| **Govt. of Odisha Design System** | Custom CSS | Clean, trustworthy government aesthetic with deep blues (`#083b77`, `#1e3a8a`), official saffron/amber accents, accessible contrast ratios, and responsive layouts. |

---

## 6. Routing & Navigation

| Technology | Version | Purpose in Project |
| :--- | :--- | :--- |
| **React Router DOM** | `^7.18.2` | Client-side declarative routing system managing navigation across all citizen and authority views. |
| **Route Protection & Guards** | Custom | Role-based navigation guards redirecting unauthenticated users or unauthorized route attempts. |
| **Deep-Linking** | `useSearchParams` | Deep linking and tab state persistence (e.g., `/dashboard?view=assigned`, `/profile?tab=feedback`, `/track?id=OD-BMC-2026-9281`). |

---

## 7. State Management & Networking

| Technology | Layer | Purpose in Project |
| :--- | :--- | :--- |
| **React Context API** | Global State | Centralized application state (`AuthContext.jsx`, `LanguageContext.jsx`). |
| **Axios** | `^1.19.0` | Promise-based HTTP client in `src/services/api.js` configured with base URL, timeout, and JWT authorization interceptors. |
| **Hybrid Resilience Layer** | API Client | Calls backend REST API endpoints and falls back gracefully to local storage if the server is offline. |

---

## 8. Internationalization & Localization (i18n)

CivicFlow supports citizen access across **12 Indian Languages**:
- **English** (`en`), **Odia** (`or`), **Hindi** (`hi`), **Bengali** (`bn`), **Telugu** (`te`), **Marathi** (`mr`), **Tamil** (`ta`), **Kannada** (`kn`), **Malayalam** (`ml`), **Gujarati** (`gu`), **Punjabi** (`pa`), **Urdu** (`ur`).
- Native translation dictionaries in `src/translations/` ensure accurate government terminology.

---

## 9. AI Chatbot & Interactive Civic Assistant

| Component | File Path | Capabilities |
| :--- | :--- | :--- |
| **JanSamadhan Civic AI Chatbot** | `src/components/chatbot/Chatbot.jsx` | • 24/7 Virtual Civic Redressal Assistant <br> • Live grievance tracking directly inside chat by entering Ticket ID <br> • Multi-lingual responses in English, Odia, and Hindi <br> • Emergency helpline routing and department contacts <br> • Step-by-step guidance on how to lodge civic complaints |

---

## 10. Machine Learning & Natural Language Processing Subsystem

CivicFlow incorporates a dedicated **Machine Learning Classification Subsystem** located in `ml_service/` built with Python, Scikit-Learn, and Pandas:

| Component | Framework / Tool | Function in Architecture |
| :--- | :--- | :--- |
| **Dataset Engine** | Pandas / CSV (`dataset/civic_grievances_dataset.csv`) | Curated municipal grievance corpus with multi-class department and 4-tier urgency labels. |
| **Feature Extraction** | `TfidfVectorizer` (Scikit-Learn) | Sublinear TF-IDF representation converting unstructured complaint text into 2,500 n-gram features. |
| **Department Classifier** | Calibrated `LinearSVC` / `MultinomialNB` | High-margin linear support vector classifier with Platt probability scaling predicting department routing. |
| **Priority & Urgency** | `RandomForestClassifier` (Scikit-Learn) | Ensemble of decision trees determining SLA urgency (Critical 4h, High 24h, Medium 48h, Low 72h). |
| **Model Persistence** | `joblib` (`.pkl`) | Serialized binary models for instant, reproducible inference. |
| **Local ML Microservice** | Python Flask / REST (`ml_service/app.py`) | Microservice at `http://127.0.0.1:8000/predict` serving real-time predictions to the Node.js backend. |
| **Backend ML Bridge** | `Backend/services/mlService.js` | Node.js service querying the Python microservice with an embedded in-memory TF-IDF fallback for 100% offline resilience. |

---

## 11. Security, Authentication & Role-Based Access Control

- **Role-Based Access Control (RBAC)**:
  - **Citizen Role**: File grievances, track status live, submit satisfaction ratings, update profile.
  - **Authority Role**: Access department-isolated grievance desks (BMC, WATCO, Works Dept, Electricity Board), triage 24h SLA emergency alerts, log official inspection notes, change ticket status, review citizen feedback.
- **Password Security**: Salted bcrypt hashing prevents plaintext storage of user credentials.
- **JWT Protection**: Secure stateless token authentication on sensitive endpoints.
- **Error Boundaries (`src/components/common/ErrorBoundary.jsx`)**: Prevents white-screen crashes with one-click recovery.
- **Department Isolation**: Ensures officers only access tickets belonging to their assigned jurisdiction.

---

## 11. Summary Table of Technologies & Versions

```text
========================================================================================
FULL STACK MERN ARCHITECTURE:
========================================================================================
Database          : MongoDB | Mongoose 8.9.2 | Dual-Mode Resilient File-Store
Backend Runtime   : Node.js v22.x | Express.js 4.21.2 (ESM)
Authentication    : JSON Web Tokens (jsonwebtoken 9.0.2) | bcryptjs 2.4.3
Backend Utilities : CORS 2.8.5 | Morgan 1.10.0 | Dotenv 16.4.7 | Nodemon 3.1.9
Frontend Core     : React 19.2.8 | ReactDOM 19.2.8 | Vite 8.2.0 (ESM)
Routing & Nav     : React Router DOM 7.18.2 (declarative client routing)
Styling Engine    : Tailwind CSS 4.3.3 | @tailwindcss/vite 4.3.3
Iconography       : Lucide React 1.28.0 (200+ vector SVG icons)
HTTP Client       : Axios 1.19.0 (with JWT interceptors & hybrid fallback)
State Management  : React Context API (AuthContext, LanguageContext)
International i18n: Native 12-Language Engine (English, Odia, Hindi, Bengali, etc.)
Virtual Assistant : JanSamadhan AI Civic Chatbot with Live Ticket Tracking
Reliability       : React ErrorBoundary with auto-recovery and diagnostic logs
========================================================================================
```

---

*Documented for CivicFlow (JanSamadhan AI) — Public Grievance Redressal System.*
