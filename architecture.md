# System Architecture

This document outlines the technical architecture of the Lenny Growth Assistant, explaining how the different components interact to deliver a seamless RAG (Retrieval-Augmented Generation) experience.

## High-Level Architecture

The system follows a modern decoupled Client-Server architecture:
1. **Frontend**: React SPA (Single Page Application) built with Vite.
2. **Backend**: Python API built with FastAPI.
3. **Database**: PostgreSQL with `pgvector` hosted on Supabase.
4. **AI Layer**: Langchain orchestration communicating with Local (Ollama) or Cloud (OpenAI/Anthropic) APIs.

```mermaid
graph TD
    Client[React Frontend] <-->|HTTP POST /api/chat| API[FastAPI Backend]
    
    subgraph Backend Layer
        API -->|Handles Req/Res| Agent[Langchain RAG Agent]
        Agent -->|Embeds Query| HF[HuggingFace Embeddings]
        subgraph Database Layer
        DB[(Supabase PostgreSQL)]
        DB -->|pgvector extension| VectorStore[langchain_pg_embedding]
    end
    
    Agent -->|Vector Search| DB
    Agent -->|Sends Prompt + Context| LLM{LLM Switcher / Router}
    end
    
    subgraph AI Providers
        LLM -->|Local| Ollama[Ollama llama3.2:1b]
        LLM -->|Cloud| CloudAPI[Anthropic/OpenAI APIs]
    end
```

## 1. Database Schema
We rely on Supabase PostgreSQL with the `pgvector` extension enabled. Langchain's `PGVector` integration automatically manages two primary tables:
- `langchain_pg_collection`: Stores logical groupings (collections) of vectors (e.g., "lenny_podcasts").
- `langchain_pg_embedding`: Stores the actual chunked text, the `vector` embeddings (384-dimensional for `all-MiniLM-L6-v2`), and a JSONB `cmetadata` column (storing the episode name and source).

## 2. API Endpoints
- `POST /api/chat`
  - **Payload**: `{ "message": "string", "session_id": "string", "use_local_llm": boolean }`
  - **Response**: `{ "reply": "string", "session_id": "string", "context_cited": boolean }`
  - **Purpose**: Acts as the sole communication bridge between the React frontend and the Agentic backend.

## 3. Component Boundaries
- **Frontend (Presentation Layer)**: Strictly handles UI state, rendering Artifacts, and managing the Markdown/HTML viewers. It holds zero business or AI logic.
- **Backend (Orchestration Layer)**: Manages RAG retrievals, prompt construction, and API key management. It provides a clean, stateless REST API to the frontend.

## 4. Ingestion & Retrieval Flow
- **Ingestion (`ingest.py`)**: Markdown files are loaded, chunked via `RecursiveCharacterTextSplitter`, embedded using a local HuggingFace CPU model, and upserted into Supabase in batches of 500 to prevent network timeouts.
- **Retrieval (`rag_agent.py`)**: Upon receiving a query, it is embedded on-the-fly. A similarity search fetches the top-K chunks from Supabase, which are injected into the LLM's context window.

## 5. Agent Routing & Model Toggle
- **Routing**: The system utilizes basic intent routing via keyword detection. If the phrase "ship 30" is detected in the payload, the backend alters the system prompt to enforce a specific writing framework, effectively "routing" the agent to a specialized sub-skill.
- **Model Toggle**: The `llm_config.py` acts as a factory. Based on the frontend's boolean flag (`use_local_llm`), it dynamically instantiates either `ChatOllama` (routing to `localhost:11434`) or a Cloud Chat model (`ChatAnthropic`/`ChatOpenAI`).

## 6. Security Considerations
- **Sandboxed Artifacts**: The frontend Artifact Viewer uses an isolated HTML `<iframe>` with the `sandbox="allow-scripts"` attribute to securely render LLM-generated code without exposing the parent window to Cross-Site Scripting (XSS).
- **Environment Variables**: API keys and Database URIs are strictly read from a `.env` file that is excluded via `.gitignore`, ensuring secrets are never checked into source control.
- **CORS**: FastAPI explicitly configures `CORSMiddleware` to prevent unauthorized cross-origin requests.

## 7. Deployment Topology
- **Local Development**: Runs via `start.bat` / `start.sh` spinning up two disparate processes (Vite Dev Server + Uvicorn).
- **Containerized Environment**: A `docker-compose.yml` file is provided to spin up the Backend API and a local Postgres DB instance together for environments that do not wish to use Supabase. 
- **Production Intent**: The frontend can be statically exported and hosted on Vercel/Netlify, while the FastAPI backend is designed to be hosted on a PaaS like Render or AWS ECS.
