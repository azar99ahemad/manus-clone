# Manus Clone (Next.js + Supabase + Free AI APIs)

Production-oriented Manus-style assistant with streaming chat, tool-augmented agent loop, provider abstraction, and Supabase persistence.

## Stack

- Next.js 16 App Router (TypeScript, Tailwind)
- shadcn-style UI primitives
- Supabase (Postgres/Auth/Realtime)
- Route handlers for backend APIs
- Provider abstraction: OpenRouter, Groq, Gemini, Ollama scaffold

## Features

- Streaming SSE chat UX with markdown + syntax highlighting
- Conversation sidebar with create, rename, delete, search
- Drag-and-drop file/image upload with parser support (PDF/DOCX/TXT/CSV/images)
- Agent loop with iterative status events and modular tool calls
- Tool framework with auto-registration
- Settings page for provider/model selection and encrypted API-key storage
- Security scaffolding: zod input validation, rate limiting, constrained code/python tool sandboxes
- Tool timeline + export conversation + command palette + resizable sidebar

## Folder Architecture

- `app/` UI + API routes
- `components/` reusable UI/chat components
- `hooks/` client state and streaming hook
- `lib/agent` agent loop
- `lib/providers` provider abstraction/implementations
- `lib/tools` modular tool system + registry
- `lib/db` Supabase repository layer
- `lib/security` encryption + rate limiting
- `supabase/migrations` SQL schema and RLS policies

## Tool System

Each tool implements:

- `name`
- `description`
- `inputSchema`
- `execute(input)`

Auto-registered tools:

- Web Search
- URL Reader
- Calculator
- Weather
- Image Analysis
- PDF Reader
- CSV Reader
- Text File Reader
- Webpage Screenshot
- Code Executor (sandboxed VM)
- Python Runner (safe arithmetic subset)
- Memory

## Prompt Templates

Prompt templates are in `lib/prompts/templates.ts`:

- Planner
- Research
- Code
- Summarizer
- General assistant

## Model Routing Suggestions

- Simple tasks → `google/gemma-3-27b-it:free`
- Reasoning → `deepseek/deepseek-r1:free`
- Coding → `qwen/qwen3-235b-a22b:free`

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Environment Variables

See `.env.example`.

Required for production:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `MASTER_ENCRYPTION_KEY`

Provider keys can be set in env or via app settings:

- `OPENROUTER_API_KEY`
- `GROQ_API_KEY`
- `GEMINI_API_KEY`
- `TAVILY_API_KEY`
- `SERPER_API_KEY`

## Supabase Configuration

1. Create a Supabase project.
2. Run SQL migration:
   - `supabase/migrations/20260715180000_init.sql`
3. Ensure RLS is enabled (migration includes owner-only policies).
4. Realtime publication includes conversation/message/memory tables.

## Local Development

```bash
npm run lint
npm run build
npm run dev
```

If Supabase is not configured, the repository layer gracefully falls back to in-memory storage for local demos.

## Docker

```bash
docker build -t manus-clone .
docker run --env-file .env.local -p 3000:3000 manus-clone
```

or

```bash
docker compose up --build
```

## Vercel Deployment

1. Import repo in Vercel.
2. Add env vars from `.env.example`.
3. Deploy.
4. Configure Supabase URL/keys and `MASTER_ENCRYPTION_KEY` in Vercel project settings.

## Provider/API Key Setup

- Open **Settings** in the app.
- Pick provider + model.
- Add API keys (OpenRouter/Groq/Gemini/Tavily).
- Keys are encrypted server-side before persistence.

## Trade-offs

- Provider responses are normalized through non-streaming provider requests and re-streamed token chunks over SSE for consistency.
- Sandboxed code/python tools intentionally support constrained execution for safety.
- Supabase Auth UI is scaffolded; local mode defaults to `demo-user` to keep zero-config development simple.
