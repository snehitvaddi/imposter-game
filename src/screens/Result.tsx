import { Button } from '../components/Button';
import type { Action, GameState } from '../game/types';

export function Result({ state, dispatch }: { state: GameState; dispatch: (a: Action) => void }) {
  if (!state.result || !state.round) return null;
  const accused = state.players.find((p) => p.id === state.result!.accusedId);
  const imposter = state.players.find((p) => p.id === state.round!.imposterId);
  const { pair } = state.round;
  const guess = state.result.imposterGuess;
  const outcome = state.result.outcome;

  // Imposter caught and still needs to guess
  if (state.result.imposterCaught && guess && guess.correct === null) {
    return (
      <div className="screen result">
        <h2>The group accused <span className="accent">{accused?.name}</span></h2>
        <p className="big">…and they were the <strong>Imposter</strong>!</p>
        <div className="card panel">
          <p className="muted small">Final chance, {imposter?.name}</p>
          <h3>Guess the Main Word</h3>
          <div className="vote-grid">
            {guess.choices.map((c) => (
              <button
                key={c}
                className="vote-tile"
                data-testid={`guess-${c}`}
                onClick={() => dispatch({ type: 'IMPOSTER_GUESS', word: c })}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // No-voting mode: just reveal who the imposter was
  if (accused === undefined || state.result.accusedId === null) {
    return (
      <div className="screen result">
        <h2 data-testid="outcome">The Imposter was…</h2>
        <div className="card big-card revealed">
          <h1 className="word">{imposter?.name}</h1>
        </div>
        <div className="card panel">
          <p className="row-between"><span className="muted">Main Word</span><strong>{pair.main}</strong></p>
          <p className="row-between"><span className="muted">Imposter Word</span><strong>{pair.imposter}</strong></p>
        </div>
        <Button className="cta" onClick={() => dispatch({ type: 'NEXT_ROUND' })} data-testid="next-round">
          Next Round
        </Button>
        <Button className="link" variant="ghost" onClick={() => dispatch({ type: 'BACK_TO_LOBBY' })} data-testid="back-to-lobby">
          Back to Lobby
        </Button>
      </div>
    );
  }

  return (
    <div className="screen result">
      <h2 data-testid="outcome">{outcome === 'IMPOSTER' ? 'Imposter wins! 🤫' : 'Group wins! 🎉'}</h2>

      <div className="card panel">
        <p className="row-between"><span className="muted">Accused</span><strong>{accused?.name}</strong></p>
        <p className="row-between"><span className="muted">Imposter</span><strong>{imposter?.name}</strong></p>
        <p className="row-between"><span className="muted">Main Word</span><strong>{pair.main}</strong></p>
        <p className="row-between"><span className="muted">Imposter Word</span><strong>{pair.imposter}</strong></p>
        {guess && guess.correct !== null && (
          <p className="row-between">
            <span className="muted">Imposter's guess</span>
            <strong>{guess.correct ? 'Correct ✅' : 'Wrong ❌'}</strong>
          </p>
        )}
      </div>

      <Button className="cta" onClick={() => dispatch({ type: 'NEXT_ROUND' })} data-testid="next-round">
        Next Round
      </Button>
      <Button className="link" variant="ghost" onClick={() => dispatch({ type: 'BACK_TO_LOBBY' })} data-testid="back-to-lobby">
        Back to Lobby
      </Button>
    </div>
  );
}
