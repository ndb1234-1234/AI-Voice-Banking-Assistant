# 🏦 AI Voice Banking Assistant — Master Full-Stack Architecture

A full-stack, enterprise-grade **AI Voice Banking Assistant** combining **React 18 + Vite** frontend, **Java 21 + Spring Boot 3.2.4** banking backend, **Python 3.13 FastAPI** multilingual AI speech & NLP microservice, and **MySQL 8**.

---

## 🏗️ System Architecture

```
┌────────────────────────────────────────────────────────────────────────┐
│                   React 18 + Vite Frontend (:5173)                     │
│  - Animated AI Banking Robot (Reddish glow #ef4444, Electric-blue eyes)│
│  - Multi-state Assistant (Greeting, Idle, Listening, Thinking, Speaking)│
│  - Digital Banking Hub: Accounts, Transfer (2-step OTP), Transactions  │
│  - Interactive Dashboard: Cashflow chart, Credit Score gauge (785/900)  │
│  - Virtual Debit Card with Freeze/Unfreeze & CVV reveal                │
│  - UPI Scan & Pay, Utility Bills, Statement Export                     │
└──────────────────┬─────────────────────────────────┬───────────────────┘
                   │ HTTP / JWT                      │ Direct Voice Stream
                   ▼                                 ▼
┌──────────────────────────────────────┐  ┌──────────────────────────────┐
│  Java Spring Boot Backend (:8080)    │  │ Python FastAPI AI (:8000)    │
│  - Spring Security 6 & JWT Auth      │  │ - OpenAI Whisper (Speech-to- │
│  - Account & Transaction Engines     │  │   Text, Multilingual)        │
│  - OTP Verification (Email/SMS)      │  │ - Multilingual NLP           │
│  - Audit Logging & Notifications     │  │   (English, Telugu, Hindi)   │
│  - Multi-turn Banking Context Provider│  │ - Context & Memory Tracker   │
│  - OpenAPI / Swagger UI              │  │ - gTTS Text-to-Speech Engine │
└──────────────────┬───────────────────┘  └──────────────┬───────────────┘
                   │ JDBC                                │
                   ▼                                     ▼
┌──────────────────────────────────────┐  ┌──────────────────────────────┐
│           MySQL 8 Database           │  │ AI Context / History Cache   │
│  - users, accounts, transactions     │  │ - Last 6-8 chat turns        │
│  - otp_verifications, chat_history   │  │ - Banking account balances   │
│  - voice_logs, login_history         │  │ - Recent debits & credits    │
└──────────────────────────────────────┘  └──────────────────────────────┘
```

---

## 🌟 Key Features

### 1. 🤖 Next-Gen Animated AI Banking Robot
- **Aesthetic**: Gunmetal titanium body with futuristic crimson-red neon halo (`#ef4444`) and electric-blue glowing pupils (`#00f0ff`).
- **Interactive Cursor Tracking**: Pupils dynamically track cursor movements across the viewport via linear interpolation (`LERP`).
- **7 Expressive States**:
  - `greeting`: Welcomes the user with an arm wave animation.
  - `idle`: Gentle breathing floating animation with natural blinking.
  - `listening`: Radar pulse soundwaves around the head while recording.
  - `thinking`: Rapid electric pupil scans and glowing chest processing pulse.
  - `speaking`: Dynamic audio equalizer mouth bars synchronized with voice playback.
  - `success`: Cheerful green bounce and nod for completed operations.
  - `error`: Warning red alert flash with diagnostic message.
- **Docking & Roaming**: Freely toggle between floating widget, screen corner docking, or minimized pill.

### 2. 🗣️ Multilingual Spontaneous Conversational AI
- Supports spontaneous phrasing in **English**, **Telugu (తెలుగు)**, and **Hindi (हिन्दी)**.
- **Context-Aware Multi-turn Memory**: Retains reference to previous responses (e.g., User: *"Show me yesterday's transactions"* -> Robot: *"You had 3 transactions..."* -> User: *"Which one was the biggest?"* -> Robot: *"Your biggest transaction was TechCorp Salary for ₹25,000"*).
- **Offline / Local Execution**: Powered by local regex + semantic intent extraction + Whisper base model + gTTS text-to-speech.

### 3. 💳 Comprehensive Digital Banking Experience
- **Accounts Hub**: View Savings, Current, Fixed Deposit, and Loan accounts; open new accounts instantly.
- **2-Step Secure Fund Transfers**: Real-time balance validation with mandatory 6-digit OTP verification for transfers $\ge$ ₹500.
- **Modern Banking Dashboard**:
  - Total Net Worth & Account Breakdown.
  - Monthly Inflow/Outflow analytics graph.
  - Experian/CIBIL Credit Score gauge (**785 / 900 - Excellent**).
  - Virtual Platinum Debit Card with 1-click **Freeze/Unfreeze** toggle and **CVV reveal**.
  - **UPI Scan & Pay** simulator and Instant Utility Bill payments (Electricity, Fiber, Mobile).
  - Account Statement download (CSV/PDF).

---

## 🚀 Quick Start Guide

### Prerequisites
- **Java 21** & Maven
- **Python 3.10 - 3.13** (with PyTorch, Whisper, FastAPI, Uvicorn)
- **Node.js 18+** & npm
- **MySQL 8.0**

---

### Step 1: Start MySQL Database
Ensure MySQL is running on port `3306`:
```sql
CREATE DATABASE ai_banking_assistant;
```
*(The Spring Boot application automatically populates the schema and seed data on startup).*

---

### Step 2: Start the Python AI Microservice (Port 8000)
```powershell
cd C:\Users\dhana\Desktop\voice_banking\ai-service
# Run using Python 3.13
C:\Users\dhana\AppData\Local\Programs\Python\Python313\python.exe -m uvicorn app:app --host 0.0.0.0 --port 8000 --reload
```
*Health Check & Swagger docs:* `http://localhost:8000/docs`

---

### Step 3: Start the Spring Boot Backend (Port 8080)
```powershell
cd C:\Users\dhana\Desktop\voice_banking
.\mvnw.cmd spring-boot:run
```
*Swagger UI & OpenAPI:* `http://localhost:8080/swagger-ui.html`

---

### Step 4: Start the React Vite Frontend (Port 5173)
```powershell
cd C:\Users\dhana\Desktop\voice_banking\frontend
npm run dev
```
Open your browser at `http://localhost:5173`.

---

## 🔑 Pre-Seeded Test Credentials

| Role | Email | Password | Pre-seeded Balance |
|---|---|---|---|
| **Primary Customer** | `dhanababu@aibank.com` | `Customer@1234` | **₹93,650.00** |
| **System Admin** | `admin@aibank.com` | `Admin@1234` | N/A |

---

## 🎙️ Sample Voice / Chat Prompts to Try

| Language | Spontaneous Prompt | Assistant Action |
|---|---|---|
| **English** | *"How much money do I have?"* | Fetches balance of all active accounts (`₹93,650.00`) |
| **English** | *"What did I spend yesterday?"* | Analyzes recent debit transactions and lists amounts |
| **English** | *"Which one was the biggest?"* | Contextual follow-up: Identifies highest transaction (`₹25,000.00`) |
| **Telugu** | *"నా అకౌంట్లో ఎంత డబ్బు ఉంది?"* | Balances returned in Telugu with audio TTS |
| **Telugu** | *"ఈ నెల నేను ఎంత ఖర్చు చేశాను?"* | Monthly spending analysis in Telugu |
| **Hindi** | *"मेरे खाते में कितने पैसे हैं?"* | Account balance returned in Hindi with audio TTS |
| **Hindi** | *"मुझे पिछले ट्रांजैक्शन दिखाओ।"* | Recent transactions summary in Hindi |
| **English** | *"Transfer 2000 to ACC100000000002"* | Opens transfer confirmation with OTP security flow |

---

## 🧪 Automated Testing

Execute the complete test suites with zero configuration:

```powershell
# 1. Python AI Service Tests (14 unit & integration tests)
cd ai-service
C:\Users\dhana\AppData\Local\Programs\Python\Python313\python.exe test_ai_service.py

# 2. Spring Boot Backend Tests (14 unit & integration tests)
cd ..
.\mvnw.cmd -B test

# 3. React Frontend Production Build
cd frontend
npm run build
```

---

## 📋 Complete REST API Reference

### 🔐 Authentication (`/api/auth`)
- `POST /api/auth/register` — Register new user
- `POST /api/auth/login` — Authenticate and receive JWT
- `POST /api/auth/refresh-token` — Exchange refresh token
- `POST /api/auth/logout` — Invalidate user session

### 🛡️ One-Time Password (`/api/otp`)
- `POST /api/otp/send` — Generate and dispatch 6-digit OTP (5-min expiry)
- `POST /api/otp/verify` — Validate OTP token with max 3 attempt guard

### 👤 Profile & User (`/api/users`)
- `GET /api/users/profile` — Fetch current user details
- `PUT /api/users/profile` — Update phone, address, settings
- `PUT /api/users/change-password` — Change password

### 💳 Accounts (`/api/accounts`)
- `GET /api/accounts` — List all user accounts
- `POST /api/accounts` — Open Savings / Current / FD account
- `GET /api/accounts/{id}/balance` — Get real-time account balance

### 💸 Transactions (`/api/transactions`)
- `POST /api/transactions/deposit` — Deposit funds
- `POST /api/transactions/withdraw` — Withdraw funds
- `POST /api/transactions/transfer` — Transfer with OTP verification
- `GET /api/transactions/history` — Paginated transactions with date filters

### 🤖 AI Assistant (`/api/chat` & `/api/voice`)
- `POST /api/chat` — Conversational AI query with banking context
- `GET /api/chat/history` — View past conversations
- `POST /api/voice` — Submit voice recording for Whisper transcription + TTS

---

## 🛡️ Banking Security Controls
- **Stateless JWT** with HS256 encryption.
- **BCrypt** password hashing (strength 12).
- **Two-Step Transfer Protection**: Strict OTP authorization on transfers $\ge$ ₹500.
- **Atomic Balance Integrity**: Overdraft and negative balance protection.
- **Audit Trails**: IP and user-agent logging for all authentication attempts.

---

## 📄 License
MIT License © 2026 AI Voice Banking Team.
