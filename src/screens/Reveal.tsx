import { Button } from '../components/Button';
import type { Action, GameState } from '../game/types';

export function Reveal({ state, dispatch }: { state: GameState; dispatch: (a: Action) => void }) {
  if (!state.reveal || !state.round) return null;
  const player = state.players[state.reveal.index];
  const isImposter = player.id === state.round.imposterId;
  const word = isImposter ? state.round.pair.imposter : state.round.pair.main;
  const hint = isImposter ? state.round.pair.imposterHint : state.round.pair.mainHint;
  const isLast = state.reveal.index === state.players.length - 1;

  return (
    <div className="screen reveal">
      <p className="muted small">Player {state.reveal.index + 1} of {state.players.length}</p>
      <h2 className="player-name" data-testid="reveal-name">{player.name}</h2>

      {!state.reveal.revealed ? (
        <>
          <div className="card big-card hidden-card">
            <p>Make sure no one else can see the screen.</p>
            <p className="muted small">Tap below when you're ready.</p>
          </div>
          <Button className="cta" onClick={() => dispatch({ type: 'REVEAL_TOGGLE' })} data-testid="reveal-show">
            Show my word
          </Button>
        </>
      ) : (
        <>
          <div className="card big-card revealed" data-testid="reveal-word">
            <span className="muted small">Your word</span>
            <h1 className="word">{word}</h1>
            {hint && <p className="hint" data-testid="reveal-hint">{hint}</p>}
          </div>
          <Button
            className="cta"
            variant="ghost"
            onClick={() => {
              dispatch({ type: 'REVEAL_TOGGLE' });
              dispatch({ type: 'REVEAL_NEXT' });
            }}
            data-testid="reveal-next"
          >
            {isLast ? 'Hide & Start Clues' : 'Hide & Pass'}
          </Button>
        </>
      )}
    </div>
  );
}
