# Eduka — Product Requirements

## Original Problem Statement
Desenvolva um chatbot. Deve ter a landing page com informações da IA, a paleta de cores é azul e branco, deve ter algumas animações e efeitos. deixe o site bem bonito. O login é feito por auth do google. A IA do chatbot deve estar conectada com a minha no N8N. Preciso do link de post das respostas para colocar no meu fluxo (HTTP request, webhook ou api?)
Link test do webhook: https://projetoprecollege.app.n8n.cloud/webhook-test/706d04e5-1670-4759-bea4-b7b019b3ae9c

## User Choices
- Auth: Emergent-managed Google Auth
- Chat flow: Synchronous — Frontend → Backend → POST N8N → return reply
- Persistence: No chat history in DB (this iteration)
- Brand: Eduka
- Concept: AI tutor using Socratic method (guides thinking, doesn't give answers)

## Architecture
- **Frontend**: React (CRA + craco), Tailwind, Shadcn, Framer Motion vibes via CSS anims
  - `/` Landing (blue+white, Playfair Display + Outfit, animations, hero chat mockup)
  - `/dashboard` Protected chat interface (Socratic tutor bubbles, typing indicator)
  - `AuthCallback` handles Emergent OAuth `#session_id=` fragment
- **Backend**: FastAPI + Motor (MongoDB)
  - `POST /api/auth/session` — exchange session_id (from Emergent) for session_token + httpOnly cookie
  - `GET /api/auth/me` — current user
  - `POST /api/auth/logout` — invalidate session + clear cookie
  - `POST /api/chat/send` — forwards message to N8N webhook, returns extracted reply
- **N8N Integration**: POST to `N8N_WEBHOOK_URL` (env var) with JSON `{message, user_id, user_name, user_email, timestamp}`. Backend extracts reply from `output/response/reply/text/message/answer/result` keys or raw text.

## What's Implemented (2026-02-15)
- Landing page with hero, method, features, how-it-works, footer + Google login CTAs
- Google login via `https://auth.emergentagent.com/?redirect=<origin>/dashboard`
- Session exchange, httpOnly cookie, `/auth/me` protection, logout
- Chat UI (Socratic left-bordered AI bubbles + neumorphic user bubbles + typing dots)
- N8N webhook forwarding + resilient reply extraction + graceful error UX (502/504 → "tutor fora do ar")
- Testing agent: 100% pass on backend (10/10) and frontend flows

## Known Non-issue
- N8N URL provided is a `/webhook-test/` — it only fires ONE request per "Execute workflow" click in n8n editor. For continuous demo, user should switch to a Production URL (`/webhook/`) once workflow is activated and update `N8N_WEBHOOK_URL` in `/app/backend/.env`.

## Backlog / Next
- P1: Save chat history per user in MongoDB (currently OFF per user choice)
- P1: Support production N8N URL via UI setting
- P2: Streaming reply (SSE) once N8N supports partial output
- P2: Multi-thread conversation memory forwarded to N8N
- P2: Dark mode toggle
