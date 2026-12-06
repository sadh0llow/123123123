from .models import Game, MAX_ATTEMPTS

# В реальном проекте — хранилище в БД/Redis; для портфолио — in-memory
games: dict[str, Game] = {}


def create_game() -> Game:
    code = _unique_code()
    game = Game(code=code)
    games[code] = game
    return game


def _unique_code() -> str:
    from .models import generate_code
    while True:
        code = generate_code()
        if code not in games:
            return code


def get_game(code: str) -> Game | None:
    return games.get(code)


def set_word(code: str, word: str) -> Game:
    game = games[code]
    if game.word is not None:
        raise ValueError("Слово уже задано")
    word = word.strip().lower()
    if not word.isalpha():
        raise ValueError("Слово должно состоять только из букв")
    game.word = word
    game.guessed = set()
    game.wrong = set()
    game.winner = None
    return game


def guess_letter(code: str, letter: str) -> Game:
    game = games[code]
    if game.word is None:
        raise ValueError("Слово ещё не задано")
    if game.winner:
        raise ValueError("Игра уже завершена")

    letter = letter.lower()
    if len(letter) != 1 or not letter.isalpha():
        raise ValueError("Нужна одна буква")
    if letter in game.guessed or letter in game.wrong:
        raise ValueError("Эта буква уже была")

    if letter in game.word:
        game.guessed.add(letter)
    else:
        game.wrong.add(letter)

    # Проверка исхода
    if game.is_won:
        game.winner = "guesser"
    elif game.attempts_left <= 0:
        game.winner = "host"

    return game