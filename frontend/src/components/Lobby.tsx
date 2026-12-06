import { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { CREATE_GAME, GET_GAME } from '../graphql';

export function Lobby({ onEnter }: { onEnter: (s: { code: string; role: 'host' | 'guesser' }) => void }) {
  const [code, setCode] = useState('');
  const [createGame] = useMutation(CREATE_GAME);
  const { refetch } = useQuery(GET_GAME, { variables: { code }, skip: true });

  const handleCreate = async () => {
    const res = await createGame() as any;
    onEnter({ code: res.data.createGame.code, role: 'host' });
  };

  const handleJoin = async () => {
    const res = await refetch({ code: code.toUpperCase() }) as any;
    if (!res.data.game) return alert('Комната не найдена');
    onEnter({ code: code.toUpperCase(), role: 'guesser' });
  };

  return (
    <div className="game-container" style={{ textAlign: 'center' }}>
      <h1 style={{ fontSize: '36px' }}>🎩 Hangman Duel</h1>
      <p className="status-text" style={{ marginBottom: '30px' }}>
        Создайте игру или присоединитесь по коду
      </p>
      
      <button onClick={handleCreate} style={{ width: '100%', padding: '15px', fontSize: '18px' }}>
        Создать игру (Host)
      </button>
      
      <div className="flex-row" style={{ margin: '30px 0' }}>
        <hr style={{ flex: 1 }} />
        <span style={{ color: 'var(--text-muted)', fontSize: '14px' }}>ИЛИ</span>
        <hr style={{ flex: 1 }} />
      </div>

      <div className="flex-row">
        <input
          placeholder="Код"
          value={code}
          onChange={e => setCode(e.target.value.toUpperCase())}
          maxLength={4}
          style={{ fontSize: '20px', textAlign: 'center', letterSpacing: '4px', width: '150px' }}
        />
        <button onClick={handleJoin} style={{ padding: '12px 24px' }}>
          Войти
        </button>
      </div>
    </div>
  );
}