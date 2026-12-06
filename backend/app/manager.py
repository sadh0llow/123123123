from fastapi import WebSocket
from typing import Dict, List

class ConnectionManager:
    def __init__(self):
        # code -> { "host": ws | None, "guesser": ws | None }
        self.rooms: Dict[str, Dict[str, WebSocket]] = {}

    async def connect(self, code: str, role: str, ws: WebSocket):
        await ws.accept()
        self.rooms.setdefault(code, {})
        self.rooms[code][role] = ws

    def disconnect(self, code: str, role: str):
        if code in self.rooms and role in self.rooms[code]:
            del self.rooms[code][role]
            if not self.rooms[code]:
                del self.rooms[code]

    async def broadcast(self, code: str, payload: dict):
        room = self.rooms.get(code, {})
        dead = []
        for role, ws in room.items():
            try:
                await ws.send_json(payload)
            except Exception:
                dead.append(role)
        for role in dead:
            self.disconnect(code, role)

manager = ConnectionManager()