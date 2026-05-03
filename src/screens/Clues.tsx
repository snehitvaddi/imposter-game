import { Button } from '../components/Button';
import type { Action, GameState } from '../game/types';

export function Clues({ state, dispatch }: { state: GameState; dispatch: (a: Action) => void }) {
  if (!state.clues) return null;
  const playerId = state.clues.order[state.clues.index];
  const player = state.players.find((p) => p.id === playerId);
  const total = state.clues.order.length;

  return (
    <div className="screen clues">
      <p className="muted small">Clue round · pass {state.clues.pass} of 2</p>
      <p className="muted small">Player {state.clues.index + 1} of {total}</p>

      <div className="card big-card">
        <span className="muted small">It's your turn</span>
        <h1 className="word" data-testid="clue-name">{player?.name}</h1>
        <p className="instruction">Say <strong>one word</strong> out loud as a clue.</p>
        <p className="muted small">Clever. Subtle. A little chaotic.</p>
      </div>

      <Button className="cta" onClick={() => dispatch({ type: 'CLUE_NEXT' })} data-testid="clue-next">
        {state.clues.index === total - 1 && state.clues.pass === 2
          ? state.votingEnabled ? 'Go to Vote' : 'Reveal Imposter'
          : 'Next Player'}
      </Button>

      <Button className="link" variant="ghost" onClick={() => dispatch({ type: 'GOTO_VOTE' })} data-testid="skip-to-vote">
        {state.votingEnabled ? 'Skip to Vote' : 'Skip to Reveal'}
      </Button>
    </div>
  );
}
