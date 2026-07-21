# Developed by Abdullah Saleem (233714) & Tabraiz Ali Khan (233685)

from fastapi import APIRouter, WebSocket, WebSocketDisconnect
import asyncio
import json
from datetime import datetime

router = APIRouter()

@router.websocket("/ws/terminal")
async def websocket_terminal(websocket: WebSocket):
    await websocket.accept()
    try:
        # We read the first message to know if it's a complex ticket to simulate RCA
        data = await websocket.receive_text()
        request_data = json.loads(data)
        ticket_id = request_data.get("ticketId", "Unknown")
        is_complex = request_data.get("isComplex", False)

        MOCK_LOGS = [
            {"node": "TriageNode", "message": f"Analyzing bug report for AET-{ticket_id}...", "delay": 1.0},
            {"node": "TriageNode", "message": "Identified affected component in repository.", "delay": 1.0},
            {"node": "ZeroTrustNode", "message": "Applying Zero-Trust protocols...", "delay": 1.0},
            {"node": "ZeroTrustNode", "message": "Scrubbing PII (Emails, API Keys) from context.", "delay": 1.5},
            {"node": "ASTAnalyzerNode", "message": "Building Abstract Syntax Tree...", "delay": 1.5},
        ]
        
        if is_complex:
            MOCK_LOGS.extend([
                {"node": "ASTAnalyzerNode", "message": "ERROR: File complexity threshold exceeded (> 1500 lines).", "delay": 1.0},
                {"node": "RCAFallbackNode", "message": "Execution halted. Generating Root Cause Analysis diagnostic report.", "delay": 2.0},
            ])
        else:
            MOCK_LOGS.extend([
                {"node": "ASTAnalyzerNode", "message": "Extracted relevant code chunks.", "delay": 1.0},
                {"node": "ExecutorNode", "message": "Generating code fix solution...", "delay": 2.0},
                {"node": "ExecutorNode", "message": "Draft PR created successfully. Awaiting HITL Review.", "delay": 1.5},
            ])

        await websocket.send_text(json.dumps({
            "timestamp": datetime.now().isoformat(),
            "node": "System",
            "message": "Connected to Aether Engine Execution Terminal..."
        }))
        await asyncio.sleep(1)
        
        for log in MOCK_LOGS:
            await websocket.send_text(json.dumps({
                "timestamp": datetime.now().isoformat(),
                "node": log["node"],
                "message": log["message"]
            }))
            await asyncio.sleep(log["delay"])
            
        await websocket.send_text(json.dumps({
            "timestamp": datetime.now().isoformat(),
            "node": "System",
            "message": "Execution workflow terminated." if is_complex else "Execution complete. Awaiting human-in-the-loop review."
        }))
        
    except WebSocketDisconnect:
        print("Client disconnected from terminal websocket")
