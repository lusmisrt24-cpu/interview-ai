# 🧠 InterviewAI – AI-Powered Mock Interview & Candidate Assessment System

InterviewAI is a full-stack web application that simulates real-world job interviews using a locally hosted AI model (Llama 3 via Ollama). It helps students prepare for technical and HR interviews, receive instant AI-powered feedback, and track their placement readiness over time.

The application runs AI locally through Ollama, eliminating the need for paid AI API subscriptions.

---

## ✨ Features

- 🔐 **User Authentication:** Secure registration and login using JWT authentication and bcrypt password hashing.
- 🎯 **Role-Based Interviews:** Practice interviews for Software Engineer, Java Developer, Web Developer, Data Analyst, ML Engineer, and DevOps Engineer roles.
- 💻 **Technical & HR Interview Modes:** Generate fresh AI-powered questions with easy, medium, and hard difficulty levels.
- 📄 **Resume Upload & Analysis:** Upload PDF, DOCX, or TXT resumes with automatic skill extraction for personalized interview questions.
- 🎤 **Text & Voice Answers:** Submit answers by typing or speaking using the browser's Speech Recognition API.
- 🤖 **AI-Powered Evaluation:** Receive a score out of 100, strengths, weaknesses, and improvement suggestions for every answer.
- 📊 **Dashboard & Analytics:** Track score trends, role-wise performance, best score, average score, and interview streaks.
- 🕘 **Interview History:** Review previous interviews with complete question-and-answer breakdowns.

---

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React.js, React Router, Axios, Recharts |
| **Backend** | Python, Flask, Flask-JWT-Extended, SQLAlchemy |
| **Database** | SQLite (MySQL supported with configuration changes) |
| **AI Model** | Llama 3 running locally through Ollama |
| **Authentication** | JWT, bcrypt |
| **Voice Input** | Browser Speech Recognition API |
| **Resume Processing** | PDF, DOCX, and TXT parsing |

---

## 📁 Project Structure

```text
interview-ai/
│
├── backend/
│   ├── app.py                  # Flask application entry point
│   ├── config.py               # Database and Ollama configuration
│   ├── requirements.txt        # Python dependencies
│   ├── models/                 # User, Interview, Question, Resume
│   ├── routes/                 # Authentication, interview, resume, analytics
│   └── utils/                  # Ollama helper and resume parser
│
└── frontend/
    ├── package.json
    └── src/
        ├── pages/               # Dashboard, StartInterview, InterviewSession,
        │                       # Result, History, and other pages
        ├── components/          # Layout, ScoreBar, Badge, Spinner
        ├── context/              # Authentication context
        └── utils/                # Axios API client
```

---

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed:

- [Python 3.10 or later](https://www.python.org/downloads/)
- [Node.js 18 or later](https://nodejs.org/)
- [Ollama](https://ollama.com/download)

### 1. Clone the Repository

```bash
git clone https://github.com/lusmisrt24-cpu/interview-ai.git
cd interview-ai
```

### 2. Set Up the AI Model

Download the Llama 3 model using Ollama:

```bash
ollama pull llama3
```

Make sure the Ollama service is running before starting the application.

### 3. Set Up the Backend

Navigate to the backend directory:

```bash
cd backend
```

Install the required dependencies:

```bash
pip install -r requirements.txt
```

Start the Flask server:

```bash
python app.py
```

The backend API will run at:

```text
http://localhost:5000
```

The SQLite database is created automatically on the first run.

### 4. Set Up the Frontend

Open a new terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install the dependencies:

```bash
npm install
```

Start the React development server:

```bash
npm start
```

The application will be available at:

```text
http://localhost:3000
```

Open the frontend URL in your browser to start practising interviews.

---

## 🔌 API Overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create a new account |
| POST | `/api/auth/login` | Log in and receive a JWT |
| POST | `/api/interview/start` | Generate interview questions using AI |
| POST | `/api/interview/<id>/answer` | Submit and evaluate an answer |
| POST | `/api/interview/<id>/finish` | Finish and score an interview |
| GET | `/api/interview/history` | Retrieve previous interviews |
| POST | `/api/resume/upload` | Upload and parse a resume |
| GET | `/api/analytics/summary` | Retrieve performance statistics |

---

## 🧪 How It Works

1. The user selects a job role, interview type, and difficulty level.
2. The backend sends a prompt to Llama 3 through Ollama to generate relevant interview questions.
3. If a resume is uploaded, extracted skills are used to personalize the questions.
4. The user answers questions by typing or using voice input.
5. Each answer is evaluated by Llama 3, which generates a score, strengths, weaknesses, and improvement tips in JSON format.
6. Interview results are stored in the database and displayed through the dashboard and analytics pages.

---

## ⚠️ Important Notes

- The first AI response may take approximately 20–40 seconds while the model loads into memory. Actual response time depends on your hardware.
- Voice input works best in browsers that support the Speech Recognition API, such as Google Chrome and Microsoft Edge.
- Ollama must be installed and running locally for AI features to work.
- Change `SECRET_KEY` and `JWT_SECRET_KEY` in `backend/config.py` before any real deployment.
- Do not expose secret keys or sensitive credentials in your public repository.

---

## 🔮 Future Improvements

- [ ] Custom-trained scoring model for answer evaluation.
- [ ] Timed interview sessions and webcam-based mock interviews.
- [ ] Downloadable PDF performance reports.
- [ ] Docker setup for one-command application startup.

---

## 👩‍💻 Author

**Lusi Mishra**

Computer Engineering Student | AI & Machine Learning Enthusiast

GitHub: [@lusmisrt24-cpu](https://github.com/lusmisrt24-cpu)

---

## Copyright

Copyright © 2026 Lusi Mishra. All rights reserved.

This project is published for portfolio and educational viewing purposes only. No permission is granted to copy, redistribute, modify, or commercially use this project's source code without prior written permission from the author.

---

<div align="center">

⭐ If you find this project useful, consider giving it a star!

</div>
