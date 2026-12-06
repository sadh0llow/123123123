import { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { GET_GAME, GUESS_LETTER } from '../graphql';
import { Hangman } from './Hangman';

export function GuesserView({ code }: { code: string }) {
  const { data, refetch } = useQuery(GET_GAME, { variables: { code } });
  const [guess] = useMutation(GUESS_LETTER);
  const [letter, setLetter] = useState('');

  useEffect(() => {
    const ws = new WebSocket(`ws://localhost:8000/ws/${code}/guesser`);
    ws.onmessage = () => refetch();
    return () => ws.close();
  }, [code, refetch]);

  const g = (data as any)?.game;
  if (!g) return <p>Загрузка...</p>;

  const submit = async () => {
    if (!letter) return;
    try {
      await guess({ variables: { code, letter } });
      setLetter('');
      refetch();
    } catch (e: any) {
      alert(e.message);
    }
  };

  const disabled = !!g.winner;

  return (
    <div className="game-container">
      <h2 style={{ textAlign: 'center' }}>Guesser — комната {code}</h2>
      
      {!g.wordSet ? (
        <p className="status-text" style={{ textAlign: 'center', marginTop: '30px' }}>
          ⏳ Ждём, пока Host загадает слово...
        </p>
      ) : (
        <>
          <Hangman wrong={g.wrong} />
          <div className="word-display">{g.maskedWord}</div>
          
          <p className="status-text" style={{ textAlign: 'center' }}>
            Неверные буквы: <b>{g.wrong.join(', ') || '—'}</b>
          </p>
          <p className="status-text" style={{ textAlign: 'center' }}>
            Осталось попыток: <b>{g.attemptsLeft}</b>
          </p>

          {!disabled && (
            <div className="flex-row" style={{ marginTop: '20px' }}>
              <input
                value={letter}
                maxLength={1}
                onChange={e => setLetter(e.target.value.toLowerCase())}
                placeholder="буква"
                style={{ width: '80px', textAlign: 'center', fontSize: '24px', textTransform: 'lowercase' }}
              />
              <button onClick={submit}>Угадать</button>
            </div>
          )}

          {g.winner && (
            <h3 className={g.winner === 'guesser' ? 'success-text' : 'error-text'} style={{ textAlign: 'center', marginTop: '20px' }}>
              {g.winner === 'guesser' ? '🏆 Вы угадали!' : '💀 Вы проиграли'}
            </h3>
          )}
        </>
      )}
    </div>
  );
}