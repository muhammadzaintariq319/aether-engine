# 🚀 Aether Engine

> AI-Powered Autonomous Bug Resolution Platform

Aether Engine is a full-stack web application that automates the software bug resolution lifecycle using an AI-agent-inspired workflow. The platform securely processes bug reports, removes sensitive information, analyzes source code structure, and either generates a proposed code fix or produces a detailed Root Cause Analysis (RCA) for complex issues.

The system combines a FastAPI backend with a React frontend to provide developers with a modern dashboard, real-time execution logs, repository management, and Human-in-the-Loop (HITL) approval before applying AI-generated changes.

---

# 📌 Problem

Modern software teams spend significant time:

- Triaging bug reports
- Understanding large codebases
- Identifying root causes
- Protecting sensitive data before AI analysis
- Reviewing AI-generated code

Existing coding assistants help write code but often do not provide an end-to-end workflow for secure, transparent bug resolution.

---

# 💡 Solution

Aether Engine automates the debugging workflow through multiple AI-driven stages:

1. Bug Ticket Creation
2. AI Triage
3. Zero-Trust PII Scrubbing
4. AST-Based Code Analysis
5. Intelligent Decision Engine
6. Automated Patch Generation
7. Human Review
8. Resolution

For highly complex issues, the system produces a Root Cause Analysis instead of attempting an unsafe automatic fix.

---

# ✨ Features

- AI Bug Triage
- Zero-Trust PII Protection
- AST Code Analysis
- Root Cause Analysis
- Repository Management
- Human-in-the-Loop Review
- Real-Time Execution Terminal
- Kanban Dashboard
- Telemetry Logging
- REST APIs
- WebSocket-Based Live Updates

---

# 🏗 System Architecture

```
User
   │
   ▼
React Dashboard
   │
   ▼
FastAPI Backend
   │
   ▼
AI Workflow

Ticket
   │
   ▼
Triage
   │
   ▼
Zero Trust
   │
   ▼
AST Analyzer
   │
   ▼
Decision Engine
   │
 ┌──────┴──────┐
 ▼             ▼
Executor     RCA
 │             │
 └──────┬──────┘
        ▼
Human Review
        ▼
Resolved
```

---

# 🛠 Technology Stack

## Frontend

- React
- Vite
- Tailwind CSS
- Axios
- React Router

## Backend

- FastAPI
- Python
- SQLAlchemy
- WebSockets

## Database

- SQLite (Development)
- MySQL (Docker)

## DevOps

- Docker
- Docker Compose

---

# 📂 Project Structure

```
Aether-Engine

backend/
frontend/
database/
docker-compose.yml
README.md
```

---

# ⚙ Installation

## Clone Repository

```bash
git clone https://github.com/muhammadzaintariq319/aether-engine.git

cd aether-engine
```

---

## Backend

```bash
cd backend

pip install -r requirements.txt

uvicorn app.main:app --reload
```

Backend

```
http://localhost:8000
```

API Docs

```
http://localhost:8000/docs
```

---

## Frontend

```bash
cd frontend

npm install

npm run dev
```

Frontend

```
http://localhost:5173
```

---

# 🐳 Docker

```bash
docker compose up --build
```

---

# 📦 Sample Data

The project includes sample bug tickets and mock execution logs for demonstration.

Example Ticket

```
Title:
Login page crashes

Priority:
High

Severity:
Critical
```

---

# 📡 API Endpoints

## Authentication

```
POST /signup

POST /login
```

## Tickets

```
GET /tickets

POST /tickets
```

## Repository

```
GET /repositories

POST /repositories
```

## Terminal

```
WebSocket

/ws/terminal
```

---

# 🔒 Security

- Zero-Trust Processing
- PII Scrubbing
- Authentication
- ORM Protection
- Input Validation

---

# 🤖 AI Workflow

1. Receive Bug Ticket
2. Classify Severity
3. Remove Sensitive Data
4. Analyze AST
5. Decide Fix Strategy
6. Generate Patch or RCA
7. Human Approval
8. Resolve Ticket

---

# 🧠 How GPT-5.6 Was Used

GPT-5.6 served as an AI engineering assistant throughout the development of Aether Engine. Rather than replacing developer decisions, it accelerated design, implementation, and documentation while all final technical decisions, testing, and code reviews remained under developer control.

### Architecture & System Design
- Designed the multi-agent workflow for the bug resolution pipeline.
- Refined the overall application architecture.
- Suggested modular backend and frontend organization.

### Backend Development
- Assisted in designing FastAPI endpoints.
- Helped structure SQLAlchemy models and database relationships.
- Suggested API request/response formats.
- Reviewed backend logic and recommended improvements.

### Frontend Development
- Helped design React component structures.
- Suggested improvements for dashboard layout and navigation.
- Improved UI consistency and component organization.

### AI Workflow Design
GPT-5.6 was used to help design and refine the following workflow:

1. Bug Ticket Intake
2. AI Triage
3. Zero-Trust PII Scrubbing
4. AST Analysis
5. Decision Engine
6. Code Fix Generation or Root Cause Analysis
7. Human-in-the-Loop Review
8. Ticket Resolution

### Documentation
GPT-5.6 accelerated the creation and refinement of:
- Project documentation
- Technical explanations
- API documentation
- README content
- Feature descriptions
- System architecture documentation

### Debugging & Code Review
- Explained error messages.
- Suggested bug fixes.
- Recommended code refactoring.
- Improved code readability and maintainability.

### Human Oversight

All AI-generated suggestions were reviewed, modified where necessary, tested locally, and validated before being integrated into the final project.

---

# 💻 How Codex Accelerated Development

Codex was used as an AI coding assistant during the development of Aether Engine to accelerate implementation, improve code quality, and reduce repetitive development tasks. It helped the team move faster while keeping developers responsible for reviewing, testing, and integrating all generated code.

## Backend Development

Codex assisted with:

- Generating FastAPI project structure and boilerplate code.
- Creating REST API endpoints for authentication, repositories, and bug tickets.
- Structuring SQLAlchemy database models and relationships.
- Implementing backend utilities and helper functions.
- Improving API logic and error handling.

## Frontend Development

Codex accelerated frontend implementation by helping with:

- Creating React components and page structures.
- Building dashboard layouts using Tailwind CSS.
- Implementing reusable UI components.
- Connecting frontend components with backend APIs.
- Improving state management and routing logic.

## AI Workflow Implementation

Codex helped implement and refine the AI orchestration workflow, including:

- Structuring agent nodes such as:
  - Triage Agent
  - Zero Trust Agent
  - AST Analyzer
  - Executor Agent
  - RCA Fallback Agent

- Improving workflow logic and data flow between components.
- Creating modular code architecture for future AI agent expansion.

## Debugging and Refactoring

Codex was used to:

- Analyze implementation errors.
- Suggest fixes for Python and JavaScript issues.
- Refactor repetitive code.
- Improve readability and maintainability.
- Optimize project structure.

## Documentation and Development Support

Codex helped accelerate:

- README creation.
- Code documentation.
- API descriptions.
- Technical explanations.
- Development notes.

## Developer Review Process

Although Codex accelerated development, every generated suggestion was reviewed, modified when necessary, tested, and validated by the development team before becoming part of the final application.
---

# 🏛 Key Technical Decisions

- FastAPI chosen for backend performance and API documentation.
- React + Vite selected for fast frontend development.
- SQLAlchemy used for ORM support.
- WebSockets implemented for real-time execution logs.
- Zero-Trust architecture used to protect sensitive information.
- Human-in-the-Loop review required before accepting AI-generated changes.

---

# 🚀 Future Improvements

- GitHub Integration
- GitLab Integration
- Real LLM Integration
- Automated Pull Requests
- CI/CD Integration
- Multi-Repository Support
- Team Collaboration
- AI Confidence Scoring

---


# 📄 License

MIT License

---

# 👥 Team

- Muhammad Zain Tariq
- Abdullah Saleem

---

# 🙏 Acknowledgements

Thanks to everyone who contributed to the design, development, testing, and evaluation of Aether Engine.
