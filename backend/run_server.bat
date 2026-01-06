@echo off
echo Starting Backend Server on 0.0.0.0...
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
pause
