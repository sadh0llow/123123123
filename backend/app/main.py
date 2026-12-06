from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware  # <-- добавь этот импорт
from strawberry.fastapi import GraphQLRouter
from .schema import schema
from .manager import manager
from .game_logic import get_game

app = FastAPI(title="Hangman Duel API")

# --- ВОТ ЭТОТ БЛОК ДОЛЖЕН БЫТЬ ОБЯЗАТЕЛЬНО ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Разрешаем твой фронтенд
    allow_credentials=True,
    allow_methods=["*"],                      # Разрешаем все методы (POST, GET)
    allow_headers=["*"],                      # Разрешаем все заголовки
)
# ---------------------------------------------

app.include_router(GraphQLRouter(schema), prefix="/graphql")


@app.websocket("/ws/{code}/{role}")
async def ws_endpoint(websocket: WebSocket, code: str, role: str):
    if role not in ("host", "guesser"):
        await websocket.close()
        return
    game = get_game(code)
    if not game:
        await websocket.close()
        return

    # Отмечаем подключение
    if role == "host":
        game.host_connected = True
    else:
        game.guesser_connected = True

    await manager.connect(code, role, websocket)
    await manager.broadcast(code, {
        "event": "player_joined",
        "role": role,
        "host_connected": game.host_connected,
        "guesser_connected": game.guesser_connected,
    })

    try:
        while True:
            await websocket.receive_text()  # держим соединение
    except WebSocketDisconnect:
        manager.disconnect(code, role)
        if role == "host":
            game.host_connected = False
        else:
            game.guesser_connected = False
        await manager.broadcast(code, {
            "event": "player_left",
            "role": role,
        })