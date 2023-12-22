from  fastapi import WebSocket
from typing import List
import json

class ConnectionManager:
    def __init__(self):
       self.active_connections: List[WebSocket] = [] 
    
    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def send_personal_message(self, message: str, websocket: WebSocket):
        await websocket.send_text(json.dumps({"status": "sent", **message[-1]}))
        return {"status": "sent", **message[-1]}
        
    async def broadcast(self, message: str):
        serialized_message = json.dumps({"status": "broadcasted", "sender": "Bot", "message": message})
        for connection in self.active_connections:
            await connection.send_text(serialized_message)
        return {"status": "broadcasted", "message": message}