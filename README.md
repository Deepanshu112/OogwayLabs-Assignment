# The Lenny Growth Assistant

A full-stack AI-powered conversational web application that acts as an expert in product management and growth. It is powered by transcripts from Lenny's Podcast and uses Retrieval-Augmented Generation (RAG) to ground its responses. 

The application supports both local LLMs (Ollama) and Cloud LLMs (Anthropic/OpenAI) and includes a specialized "Ship 30 for 30" essay generation skill with a split-pane Artifact Viewer.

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
ollama pull llama3.2:1b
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
1. Open the frontend URL in your browser.
2. Ensure both the backend and frontend servers are running simultaneously in separate terminals.
3. Use the toggle button in the header to switch between Local (Ollama) and Cloud (Anthropic/OpenAI) AI models.
4. Try asking for a "Ship 30 for 30 essay" to test the specialized Agent skill and the Artifact Viewer panel!
