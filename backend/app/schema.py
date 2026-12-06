import strawberry
from typing import Optional
from .game_logic import create_game, get_game, set_word, guess_letter
from .manager import manager

@strawberry.type
class GameState:
    code: str
    masked_word: str
    guessed: list[str]
    wrong: list[str]
    attempts_left: int
    winner: Optional[str]
    word_set: bool
    host_connected: bool
    guesser_connected: bool

def _to_state(g) -> GameState:
    return GameState(
        code=g.code,
        masked_word=g.masked_word,
        guessed=sorted(g.guessed),
        wrong=sorted(g.wrong),
        attempts_left=g.attempts_left,
        winner=g.winner,
        word_set=g.word is not None,
        host_connected=g.host_connected,
        guesser_connected=g.guesser_connected,
    )

@strawberry.type
class Query:
    @strawberry.field
    def game(self, code: str) -> Optional[GameState]:
        g = get_game(code)
        return _to_state(g) if g else None

@strawberry.type
class Mutation:
    @strawberry.mutation
    async def create_game(self) -> GameState:
        g = create_game()
        await manager.broadcast(g.code, {"event": "created", "code": g.code})
        return _to_state(g)

    @strawberry.mutation
    async def set_word(self, code: str, word: str) -> GameState:
        g = set_word(code, word)
        await manager.broadcast(code, {"event": "word_set", "state": _to_state(g).__dict__})
        return _to_state(g)

    @strawberry.mutation
    async def guess_letter(self, code: str, letter: str) -> GameState:
        g = guess_letter(code, letter)
        await manager.broadcast(code, {"event": "guessed", "state": _to_state(g).__dict__})
        return _to_state(g)

schema = strawberry.Schema(query=Query, mutation=Mutation)