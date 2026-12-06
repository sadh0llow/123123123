from dataclasses import dataclass, field
from typing import Set, List, Optional
import random
import string

MAX_ATTEMPTS = 6

@dataclass
class Game:
    code: str
    word: Optional[str] = None            # загаданное слово (None до setup)
    guessed: Set[str] = field(default_factory=set)   # угаданные буквы
    wrong: Set[str] = field(default_factory=set)     # неверные буквы
    host_connected: bool = False
    guesser_connected: bool = False
    winner: Optional[str] = None          # "host" | "guesser" | None

    @property
    def attempts_left(self) -> int:
        return MAX_ATTEMPTS - len(self.wrong)

    @property
    def masked_word(self) -> str:
        if not self.word:
            return ""
        return " ".join(
            ch if ch in self.guessed or ch == " " else "_"
            for ch in self.word
        )

    @property
    def is_won(self) -> bool:
        if not self.word:
            return False
        return all(ch in self.guessed or ch == " " for ch in self.word)


def generate_code() -> str:
    return "".join(random.choices(string.ascii_uppercase + string.digits, k=4))