# Puzzle — AI-Powered Interactive Programming Learning

[English](README.md) | [简体中文](README.zh-CN.md)

Puzzle is a full-stack programming education platform that combines adaptive skill assessment, personalized learning plans, interactive coding, mastery tracking, AI feedback, and intelligent debugging. The current MVP focuses on Python while keeping the architecture extensible for C, C++, and Java.

**Live demo:** [puzzle-ai-learning.vercel.app](https://puzzle-ai-learning.vercel.app/)

> The public deployment is an interactive frontend demonstration. Run the complete stack locally to use the FastAPI backend, persistent database, configurable LLM providers, and Docker-based Python execution sandbox.

![Puzzle learning dashboard](design/implementation-dashboard-final.png)

## Product Workflow

1. Select a programming language, learning goal, and current level.
2. Complete an AI-assisted diagnostic assessment.
3. Review strengths, knowledge gaps, and a personalized learning plan.
4. Study concepts and solve questions in an interactive learning workspace.
5. Write and execute Python in the embedded Monaco editor.
6. Receive feedback and update knowledge mastery scores.
7. Use the AI Debug workspace to analyze errors and improve code.

## Core Features

- **Adaptive assessment** — evaluates a learner's current knowledge and identifies gaps.
- **Personalized planning** — generates a learning path based on goals, level, and assessment results.
- **Mastery tracking** — records knowledge-level progress and incorrect-answer counts.
- **Interactive learning** — combines explanations, examples, questions, and immediate feedback.
- **Online coding** — provides a Monaco-based editor and controlled Python execution.
- **AI debugging** — explains errors, identifies likely locations, proposes fixes, and suggests improvements.
- **Pluggable AI providers** — supports OpenAI, DeepSeek, and Qwen through a shared backend interface.
- **Rule-based fallback** — keeps the primary learning flow demonstrable without an API key.

## Architecture

~~~mermaid
flowchart LR
    A[Next.js Web App] -->|/api/v1| B[FastAPI API]
    B --> C[(PostgreSQL / SQLite)]
    B --> D[LLM Provider Layer]
    D --> E[OpenAI]
    D --> F[DeepSeek]
    D --> G[Qwen]
    B --> H[Docker Python Sandbox]
~~~

The frontend calls a same-origin <code>/api/v1</code> endpoint. Next.js proxies those requests to <code>BACKEND_URL</code>, which avoids exposing the backend directly to the browser and prevents mixed-content problems in HTTPS environments.

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4, Monaco Editor |
| Backend | FastAPI, Pydantic, SQLAlchemy |
| Database | PostgreSQL 16; SQLite fallback for local development |
| AI | OpenAI, DeepSeek, Qwen, deterministic mock provider |
| Code execution | Isolated Docker-based Python runner with resource and time limits |
| Tooling | Docker Compose, Pytest, ESLint, TypeScript |

## Repository Structure

~~~text
Puzzle/
├── frontend/          # Next.js application and interactive learning UI
├── backend/           # FastAPI API, learning logic, AI adapters, and sandbox
├── design/            # Selected visual direction and design QA artifacts
├── .env.example       # Safe environment-variable template
├── docker-compose.yml # Full local stack
└── design-qa.md       # Visual implementation review notes
~~~

## Getting Started

### Option 1: Run the complete stack with Docker

Requirements: Docker and Docker Compose.

~~~bash
git clone https://github.com/HongziXu/Hz-X-Puzzle-ai-learning.git
cd Hz-X-Puzzle-ai-learning
cp .env.example .env
docker compose up --build
~~~

Then open:

- Web application: <code>http://localhost:3000</code>
- FastAPI documentation: <code>http://localhost:8000/docs</code>

The default <code>LLM_PROVIDER=mock</code> configuration requires no external API key.

### Option 2: Run frontend and backend separately

Backend:

~~~bash
cd backend
python -m venv .venv
.venv/bin/pip install -r requirements.txt
CODE_RUNNER=local .venv/bin/uvicorn app.main:app --reload
~~~

Frontend, in another terminal:

~~~bash
cd frontend
npm install
npm run dev
~~~

<code>CODE_RUNNER=local</code> should only be used with trusted code during local development. Use the Docker runner for isolated execution.

## AI Configuration

Copy <code>.env.example</code> to <code>.env</code>, select a provider, and add only the corresponding key:

~~~dotenv
LLM_PROVIDER=openai
OPENAI_API_KEY=your_key_here
~~~

Available providers: <code>mock</code>, <code>openai</code>, <code>deepseek</code>, and <code>qwen</code>.

Never commit real API keys or a populated <code>.env</code> file.

## Validation

~~~bash
cd backend
.venv/bin/pytest -q

cd ../frontend
npm run lint
npm run typecheck
npm run build
~~~

## Security Notes

The Docker execution mode runs learner code in a separate Python container with no network access, a read-only filesystem, and CPU, memory, process, and execution-time limits. The local runner is intentionally restricted to trusted development environments and should not be enabled in production.

## Current Scope and Roadmap

The MVP currently delivers the Python learning loop: onboarding, assessment, plan generation, learning tasks, answer submission, feedback, mastery updates, online coding, and debugging. Planned extensions include authentication, stronger production persistence, broader curriculum coverage, additional programming languages, and production-grade deployment of the complete backend workflow.

## License

No open-source license has been assigned yet. All rights are reserved by the repository owner.
