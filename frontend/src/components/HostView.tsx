import { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { GET_GAME, SET_WORD } from '../graphql';
import { Hangman } from './Hangman';

export function HostView({ code }: { code: string }) {
  const { data, refetch } = useQuery(GET_GAME, { variables: { code } });
  const [setWord] = useMutation(SET_WORD);
  const [word, setWordInput] = useState('');

  useEffect(() => {
    const ws = new WebSocket(`ws://localhost:8000/ws/${code}/host`);
    ws.onmessage = () => refetch();
    return () => ws.close();
  }, [code, refetch]);

  const g = (data as any)?.game;
  if (!g) return <p>Загрузка...</p>;

  const submitWord = async () => {
    if (!word.trim()) return;
    await setWord({ variables: { code, word } });
    setWordInput('');
    refetch();
  };

  return (
    <div className="game-container">
      <h2 style={{ textAlign: 'center' }}>Хост — комната {code}</h2>
      <p className="status-text" style={{ textAlign: 'center' }}>
        Guesser подключён: {g.guesserConnected ? <span className="success-text">✅ Да</span> : <span className="error-text">⏳ Нет</span>}
      </p>

      {!g.wordSet && (
        <div className="flex-row" style={{ marginTop: '40px' }}>
          <input
            placeholder="Загадайте слово"
            value={word}
            onChange={e => setWordInput(e.target.value)}
          />
          <button onClick={submitWord}>Загадать</button>
        </div>
      )}

      {g.wordSet && (
        <>
          <Hangman wrong={g.wrong} />
          <div className="word-display">{g.maskedWord}</div>
          
          <p className="status-text" style={{ textAlign: 'center' }}>
            Неверные буквы: <b>{g.wrong.join(', ') || '—'}</b>
          </p>
          <p className="status-text" style={{ textAlign: 'center' }}>
            Осталось попыток: <b>{g.attemptsLeft}</b>
          </p>
          
          {g.winner && (
            <h3 className={g.winner === 'host' ? 'success-text' : 'error-text'} style={{ textAlign: 'center', marginTop: '20px' }}>
              {g.winner === 'host' ? '🏆 Победа Host!' : '🎉 Guesser угадал!'}
            </h3>
          )}
        </>
      )}
    </div>
  );
}