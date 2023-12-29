from  fastapi import WebSocket
from typing import List
import json

class ConnectionManager:
    def __init__(self):
        self.active_connections = {}

    async def connect(self, websocket: WebSocket):
        self.active_connections[websocket] = True
        await websocket.accept()

    def disconnect(self, websocket: WebSocket):
        self.active_connections[websocket] = False

    async def send_personal_message(self, message: str, websocket: WebSocket):
        await websocket.send_text(json.dumps({"status": "sent","timestamp": "", **message[-1]}))
        return {"status": "sent", **message[-1]}
        
    async def broadcast(self, message: str):
        serialized_message = json.dumps({"status": "broadcasted", "sender": "Bot", "message": message})
        for websocket, active in list(self.active_connections.items()):
            if active:  # Check if the connection is still open
                try:
                    await websocket.send_text(serialized_message)
                    return {"status": "broadcasted", "message": message}
                except Exception as e:
                    print(f"Error broadcasting to a connection: {e}")
                    self.active_connections.pop(websocket, None)
                    # Handle the exception, remove the connection from active_connections if necessary
        