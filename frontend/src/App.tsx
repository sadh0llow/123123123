import { useState } from 'react';
import { ApolloProvider } from '@apollo/client/react';
import { client } from './apollo';
import { Lobby } from './components/Lobby';
import { HostView } from './components/HostView';
import { GuesserView } from './components/GuesserView';

type Session = { code: string; role: 'host' | 'guesser' } | null;

function Inner() {
  const [session, setSession] = useState<Session>(null);

  if (!session) return <Lobby onEnter={setSession} />;
  if (session.role === 'host')
    return <HostView code={session.code} />;
  return <GuesserView code={session.code} />;
}

export default function App() {
  return (
    <ApolloProvider client={client}>
      <Inner />
    </ApolloProvider>
  );
}