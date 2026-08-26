#!/bin/bash

echo "Starting Lenny Growth Assistant..."

# Start Backend in the background
echo "Starting FastAPI Backend..."
cd backend
# Check if venv exists and activate it
if [ -d ".venv" ]; then
    source .venv/bin/activate
fi
python -m uvicorn main:app --reload &
BACKEND_PID=$!
cd ..

# Start Frontend
echo "Starting React Frontend..."
cd frontend
npm run dev

# Cleanup background process if frontend stops
trap "kill $BACKEND_PID" EXIT
