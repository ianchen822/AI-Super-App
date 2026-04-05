import os
from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from services.websocket import manager
from agents.state import WebAppIntent
from agents.workflow import app_graph
from langchain_core.messages import HumanMessage
import asyncio
import json

app = FastAPI(title="AI Super App API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory threads for LangGraph (For MVP)
active_threads = {}

@app.websocket("/ws/ai")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            # We can handle frontend messages here if needed natively over WS
            pass
    except WebSocketDisconnect:
        manager.disconnect(websocket)

@app.post("/api/ai/intent")
async def handle_intent(intent: WebAppIntent):
    thread_id = "session_1" # In a real app, this comes from auth/session
    
    # Broadcast that AI is thinking
    await manager.broadcast_step("init", "Understanding your request...")
    
    # Run the graph in background so we don't block
    asyncio.create_task(run_agent(thread_id, intent.query))
    return {"status": "started", "thread_id": thread_id}

async def run_agent(thread_id: str, query: str):
    config = {"configurable": {"thread_id": thread_id}}
    state = {"messages": [HumanMessage(content=query)], "current_intent": query, "is_cancelled": False}
    active_threads[thread_id] = state

    # This streams updates. In a production app with Langgraph we can use .astream()
    # For MVP we just invoke. The Tools themselves will broadcast steps to WS!
    
    try:
        await manager.broadcast_step_complete("init")
        if app_graph:
             # Run sync graph in thread or make graph async. By default tool calls are async because we defined them as async
             # But LangGraph sync compile handles it. Better to use astream for realism.
             async for event in app_graph.astream(state, config, stream_mode="values"):
                  if active_threads[thread_id].get("is_cancelled"):
                       break
        
        await manager.broadcast_step("done", "✅ AI 所有的動作都已經執行完畢！")
        await manager.broadcast_step_complete("done")
    except Exception as e:
        print(f"Error running agent: {e}")
        await manager.broadcast_step("error", "Failed to run agent. Check API Key.")
        await manager.broadcast_step_complete("error")

@app.post("/api/ai/cancel")
async def cancel_intent():
    thread_id = "session_1"
    if thread_id in active_threads:
        active_threads[thread_id]["is_cancelled"] = True
    await manager.broadcast_action("cancel_ack", {})
    return {"status": "cancelled"}

@app.get("/api/health")
async def health_check():
    return {"status": "ok"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
