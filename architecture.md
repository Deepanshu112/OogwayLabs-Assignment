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
        Agent -->|Vector Search| DB[(Supabase pgvector)]
        Agent -->|Sends Prompt + Context| LLM{LLM Switcher}
    end
    
    subgraph AI Providers
        LLM -->|Local| Ollama[Ollama llama3.2:1b]
        LLM -->|Cloud| CloudAPI[Anthropic/OpenAI APIs]
    end
```

## Component Breakdown

### 1. The Data Ingestion Pipeline (`ingest.py`)
- **Source**: Raw markdown transcripts from Lenny's Podcast.
- **Processing**: The text is loaded using `TextLoader` and chunked using Langchain's `RecursiveCharacterTextSplitter` to ensure chunks fit within the LLM context window without breaking sentences awkwardly.
- **Embedding**: Chunks are converted into vector embeddings using the local `HuggingFaceEmbeddings` model (`all-MiniLM-L6-v2`).
- **Storage**: The vectors and their metadata (e.g., episode names) are batched (500 chunks per batch) and upserted into a Supabase PostgreSQL database using the `PGVector` integration. Batching was crucial to prevent connection timeouts and memory overflow.

### 2. The API Layer (`main.py`)
- **Framework**: FastAPI is chosen for its asynchronous capabilities and automatic OpenAPI documentation.
- **Endpoints**: Exposes a single `/api/chat` endpoint that accepts the user's message, `session_id`, and the `use_local_llm` boolean flag.
- **CORS**: Configured to accept cross-origin requests from the React frontend running on a different port.

### 3. The RAG Agent (`rag_agent.py`)
- **Retrieval**: Uses Langchain's `create_retrieval_chain`. When a query arrives, it embeds the query, performs a cosine similarity search against Supabase, and retrieves the top matching chunks.
- **Prompt Engineering**: The retrieved documents are injected into a highly specific system prompt that instructs the AI to adopt the persona of an expert PM and heavily rely on the provided context.
- **Skills**: Contains specific logic to detect if the user wants a "Ship 30 for 30" essay. If so, a specialized prompt template is appended to enforce formatting rules.

### 4. The LLM Configuration (`llm_config.py`)
- **Flexibility**: Abstracted logic to toggle between `ChatOllama`, `ChatAnthropic`, and `ChatOpenAI`.
- **Resilience**: Easily swaps to smaller local models (like `llama3.2:1b`) if the host machine has limited RAM, avoiding out-of-memory crashes.

### 5. The Frontend UI (`React`)
- **Component-Driven**: Built modularly (`Sidebar`, `ChatArea`, `ModelToggle`, `ArtifactViewer`).
- **State Management**: Uses React hooks (`useState`, `useEffect`) to manage chat history and loading states.
- **Artifact Isolation**: Uses a regex parser to detect markdown/HTML code blocks in the AI's response. If found, it intercepts them and safely renders them in an isolated `<iframe>` or a Markdown viewer in a split-pane layout.
