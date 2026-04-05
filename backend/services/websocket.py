import json
from typing import Dict, Any, List
from fastapi import WebSocket

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast_action(self, tool_name: str, args: Dict[str, Any]):
        message = {
            "type": "action",
            "tool": tool_name,
            "args": args
        }
        await self._broadcast_json(message)
        
    async def broadcast_step(self, step_id: str, text: str):
        message = {
            "type": "step",
            "id": step_id,
            "text": text
        }
        await self._broadcast_json(message)
        
    async def broadcast_step_complete(self, step_id: str):
        message = {
            "type": "step_complete",
            "id": step_id
        }
        await self._broadcast_json(message)
        
    async def _broadcast_json(self, message: dict):
        for connection in self.active_connections:
            await connection.send_json(message)

manager = ConnectionManager()
