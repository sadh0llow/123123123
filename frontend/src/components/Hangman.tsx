const STAGES = [
  `
  +---+
  |   |
      |
      |
      |
      |
=========`,
  `
  +---+
  |   |
  O   |
      |
      |
      |
=========`,
  `
  +---+
  |   |
  O   |
  |   |
      |
      |
=========`,
  `
  +---+
  |   |
  O   |
 /|   |
      |
      |
=========`,
  `
  +---+
  |   |
  O   |
 /|\\  |
      |
      |
=========`,
  `
  +---+
  |   |
  O   |
 /|\\  |
 /    |
      |
=========`,
  `
  +---+
  |   |
  O   |
 /|\\  |
 / \\  |
      |
=========`,
];

export function Hangman({ wrong }: { wrong: string[] }) {
  const stage = Math.min(wrong.length, STAGES.length - 1);
  return (
    <div style={{ display: 'flex', justifyContent: 'center', margin: '20px 0' }}>
      <pre style={{ 
        fontSize: 24, 
        lineHeight: 1.2, 
        color: 'var(--text-muted)',
        fontFamily: 'monospace',
        textAlign: 'left'
      }}>
        {STAGES[stage]}
      </pre>
    </div>
  );
}