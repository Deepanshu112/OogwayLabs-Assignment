@echo off
echo Starting Lenny Growth Assistant...

echo Starting FastAPI Backend in a new window...
:: Open a new command prompt window, activate venv, and run the backend
start "Lenny Backend" cmd /k "cd backend && if exist .venv\Scripts\activate.bat (call .\.venv\Scripts\activate.bat) && python -m uvicorn main:app --reload"

echo Starting React Frontend...
cd frontend
npm run dev
