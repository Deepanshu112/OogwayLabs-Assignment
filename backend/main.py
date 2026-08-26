from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy.orm import Session
from database import engine, Base, get_db
import models
from rag_agent import handle_chat

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="The Lenny Growth Assistant API")

# Setup CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    message: str
    session_id: str | None = None
    use_local_llm: bool = True

@app.get("/health")
def health_check():
    return {"status": "ok", "message": "The Lenny Growth Assistant API is running"}

@app.post("/api/chat")
def chat_endpoint(request: ChatRequest, db: Session = Depends(get_db)):
    # 1. Handle Session
    if not request.session_id:
        db_session = models.Session()
        db.add(db_session)
        db.commit()
        db.refresh(db_session)
        session_id = db_session.id
    else:
        session_id = request.session_id
        db_session = db.query(models.Session).filter(models.Session.id == session_id).first()
        if not db_session:
            raise HTTPException(status_code=404, detail="Session not found")

    # 2. Save User Message
    user_msg = models.Message(session_id=session_id, role="user", content=request.message)
    db.add(user_msg)
    db.commit()

    # 3. Get Chat History
    history_msgs = db.query(models.Message).filter(models.Message.session_id == session_id).order_by(models.Message.created_at).all()
    # Format for Langchain
    formatted_history = []
    for msg in history_msgs[:-1]: # exclude the current one we just added
        if msg.role == "user":
            formatted_history.append(("human", msg.content))
        else:
            formatted_history.append(("assistant", msg.content))

    # 4. Generate AI Response via RAG
    ai_response, context_used = handle_chat(request.message, request.use_local_llm, formatted_history)

    # 5. Save AI Message
    ai_msg = models.Message(session_id=session_id, role="assistant", content=ai_response)
    db.add(ai_msg)
    db.commit()

    # Parse artifacts if any (e.g. Markdown or HTML)
    # Simple extraction for frontend: We can just return the raw string and let the frontend parse ```html blocks
    return {
        "reply": ai_response,
        "session_id": session_id,
        "context_cited": bool(context_used)
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
