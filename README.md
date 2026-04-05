# AI-First Super App (Shopping MVP)

This is a prototype of an AI-operating system for apps where the AI can control the UI like a human, executing tasks step-by-step with real-time UI highlighting and state visualization.

## Technologies Used
- **Frontend**: React (Vite) + Zustand + TailwindCSS
- **Backend**: Python + FastAPI
- **AI Agent Workflow**: LangGraph + LangChain + OpenAI Core

## Setup Instructions

### 1. Backend Setup
Node.js was not found, so we initialized the environment via Python environments.
1. `cd backend`
2. Activate your Virtual Environment (e.g., `venv\Scripts\activate` on Windows).
3. Install dependencies: `pip install fastapi uvicorn langgraph langchain-core langchain-openai pydantic websockets`.
4. Define your API key: `set OPENAI_API_KEY=your_key` (Windows) or `export OPENAI_API_KEY=your_key` (Mac/Linux).
5. Start the backend: `python main.py` (Runs on `http://localhost:8000`)

### 2. Frontend Setup
Because Node.js and NPM may not be installed locally on your current terminal, the boilerplates were manually generated.
Once you have Node.js installed:
1. `cd frontend`
2. `npm install`
3. `npm run dev` (Runs on `http://localhost:5173`)

## How it works (AI interacting with UI)

1. The frontend (`useAILayer.ts`) establishes a WebSocket to FastAPI (`ws://localhost:8000/ws/ai`).
2. The user types an intent into the AI Assistant Panel (e.g. "Find me a smartwatch and add to cart").
3. FastAPI triggers LangGraph (`workflow.py`).
4. LangGraph iterates over its Nodes. When it decides to use a frontend tool (like `type_search` or `click_add_to_cart`), the Python tool function executes.
5. Inside the Python tool, it sends a WebSocket broadcast `manager.broadcast_action()`.
6. The frontend receives `{ type: "action", tool: "type_search", args: {"query": "smartwatch"} }`.
7. `useAILayer` interprets the action, highlights the DOM element (`.ai-highlight`), and executes the Zustand store setter directly (`setSearchQuery`).
8. Progress is simultaneously streamed to the floating panel (`aiSteps`).

## Interrupt Mechanism
There's an "Interrupt" button in the AI Assistant Panel which hits the `/api/ai/cancel` endpoint and halts the LangGraph workflow instantly by marking `is_cancelled=True` in the `AgentState`.
