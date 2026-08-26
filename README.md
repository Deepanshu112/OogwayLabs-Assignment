# The Lenny Growth Assistant

A full-stack AI-powered conversational web application that acts as an expert in product management and growth. It is powered by transcripts from Lenny's Podcast and uses Retrieval-Augmented Generation (RAG) to ground its responses. 

## Architecture Overview
- **Frontend:** React (Vite) with dynamic Chat UI, Model Toggle (Local/Cloud), and an Artifact Viewer using an isolated `<iframe>` for rendering HTML/Markdown securely.
- **Backend:** FastAPI (Python) handling conversational history, RAG pipeline, and API endpoints.
- **Database:** Supabase (PostgreSQL with `pgvector` extension) storing conversational history and vectorized document chunks.
- **AI/LLM:** Langchain orchestrates the RAG pipeline, using HuggingFace (`all-MiniLM-L6-v2`) for embeddings, and dynamically switching between local (Ollama) and cloud (Anthropic/OpenAI) models.

## Prerequisites
- **Python 3.10+** (for the backend)
- **Node.js 18+** (for the React frontend)
- **Ollama** (if you want to run AI models locally)
- **Supabase** (for the pgvector database)

---

## 1. Backend Setup (FastAPI & RAG)

Open a terminal and navigate to the backend folder:
```bash
cd backend
```

**Step 1: Setup Virtual Environment & Install Dependencies**
```bash
python -m venv .venv
# Activate the environment:
# On Windows:
.\.venv\Scripts\activate
# On Mac/Linux:
source .venv/bin/activate

pip install -r requirements.txt
```

**Step 2: Configure Environment Variables**
Copy `.env.example` to a new file named `.env` in the root folder of the project.
Add your Supabase Connection Pooler URL (IPv4 port 6543) to `DATABASE_URL`. 
*(Optional: Add `OPENAI_API_KEY` or `ANTHROPIC_API_KEY` if you want to use cloud models).*

**Step 3: Ingest Data (First Time Only)**
To chunk and upload the markdown transcripts to Supabase:
```bash
python ingest.py
```
*(Wait for this to finish. It will upload the vectors in batches of 500).*

**Step 4: Run the Backend Server**
```bash
python -m uvicorn main:app --reload
```
The API will be available at `http://localhost:8000`.

---

## 2. LLM Setup (Ollama)

If you are using Local Models, ensure Ollama is installed and running in the background. Then pull the required model in a new terminal:
```bash
ollama pull llama3.1
```
*(If you change the model in `backend/llm_config.py`, make sure to pull that exact model via ollama).*

---

## 3. Frontend Setup (React & Vite)

Open a NEW terminal and navigate to the frontend folder:
```bash
cd frontend
```

**Step 1: Install Dependencies**
```bash
npm install
```

**Step 2: Run the UI Server**
```bash
npm run dev
```
The Frontend UI will be available at `http://localhost:5173`.

---

## Usage Guide

### One-Command Startup
For convenience, you can start both the backend and frontend simultaneously with a single command from the root directory:
- **Windows:** Double click `start.bat` or run `.\start.bat` in your terminal.
- **Mac/Linux:** Run `./start.sh` in your terminal (you may need to make it executable first with `chmod +x start.sh`).

### Manual Startup
1. Open the frontend URL in your browser (`http://localhost:5173`).
2. Ensure both the backend and frontend servers are running simultaneously in separate terminals.
3. Use the toggle button in the header to switch between Local (Ollama) and Cloud (Anthropic/OpenAI) AI models.
4. Try asking for a "Ship 30 for 30 essay" to test the specialized Agent skill and the Artifact Viewer panel!

---

## Tests
Currently, the application relies on manual end-to-end testing. To test the core functionalities:
1. **RAG Test:** Ask *"What are some tips for finding product-market fit?"*. The UI should state "✓ Grounded in Lenny's Transcripts".
2. **Artifact Viewer Test:** Ask *"Write a Ship 30 essay about product growth."* The artifact viewer panel should smoothly slide out to render the markdown.
3. **Model Toggle Test:** Switch the toggle from Local to Cloud and send a message (ensure API keys are in `.env`).

---

## Troubleshooting

1. **`Name or service not known` or Supabase Connection Refused**
   - Supabase direct connections (`db.xxx.supabase.co`) use IPv6. If your network doesn't support IPv6, use the **IPv4 Connection Pooler URL** provided in your Supabase dashboard (e.g., `aws-0-ap-northeast-1.pooler.supabase.com:6543`) in your `.env` file.

2. **`unable to allocate CPU_REPACK buffer` / Out of Memory (Ollama)**
   - `llama3.1` requires ~4.7GB of free RAM. If Ollama crashes, your machine is out of memory. 
   - **Fix:** Change the model to `llama3.2:1b` in `backend/llm_config.py`, run `ollama pull llama3.2:1b`, and restart the backend.

3. **`Failed to fetch` or `ERR_CONNECTION_REFUSED` on Frontend**
   - Ensure the FastAPI backend is running via `python -m uvicorn main:app --reload` on port 8000.

4. **`Model not found` in Backend Logs**
   - You must manually pull the model via the terminal (`ollama pull llama3.1`) before the Python script can use it.
