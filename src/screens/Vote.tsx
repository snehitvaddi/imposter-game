import { useState } from 'react';
import { Button } from '../components/Button';
import type { Action, GameState } from '../game/types';

export function Vote({ state, dispatch }: { state: GameState; dispatch: (a: Action) => void }) {
  const [showBallot, setShowBallot] = useState(false);
  if (!state.vote) return null;
  const voterId = state.vote.order[state.vote.currentVoterIndex];
  const voter = state.players.find((p) => p.id === voterId);
  const candidates = state.vote.candidates
    ? state.players.filter((p) => state.vote!.candidates!.includes(p.id))
    : state.players.filter((p) => p.id !== voterId);

  return (
    <div className="screen vote">
      <p className="muted small">
        Voter {state.vote.currentVoterIndex + 1} of {state.vote.order.length}
        {state.vote.candidates && ' · re-vote (tie)'}
      </p>
      <h2 className="player-name" data-testid="voter-name">{voter?.name}'s vote</h2>

      {!showBallot ? (
        <>
          <div className="card big-card hidden-card">
            <p>Pass the device to <strong>{voter?.name}</strong>.</p>
            <p className="muted small">Tap when ready to cast your secret vote.</p>
          </div>
          <Button className="cta" onClick={() => setShowBallot(true)} data-testid="open-ballot">
            Open Ballot
          </Button>
        </>
      ) : (
        <div className="ballot">
          <p className="muted small">Who do you think is the Imposter?</p>
          <div className="vote-grid">
            {candidates.map((c) => (
              <button
                key={c.id}
                className="vote-tile"
                data-testid={`vote-${c.name}`}
                onClick={() => {
                  dispatch({ type: 'CAST_VOTE', targetId: c.id });
                  setShowBallot(false);
                }}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
