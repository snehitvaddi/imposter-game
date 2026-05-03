import { useState } from 'react';
import { Button } from '../components/Button';
import type { Action, GameState } from '../game/types';

export function Lobby({ state, dispatch }: { state: GameState; dispatch: (a: Action) => void }) {
  const [name, setName] = useState('');
  const canStart = state.players.length >= 3;

  const add = () => {
    if (!name.trim()) return;
    dispatch({ type: 'ADD_PLAYER', name });
    setName('');
  };

  return (
    <div className="screen lobby">
      <header className="hero">
        <h1 className="logo">Imposter</h1>
        <p className="tagline">A chaotic, grown‑up guessing game</p>
      </header>

      <section className="card panel">
        <h2>Players</h2>
        <ul className="player-list" data-testid="player-list">
          {state.players.length === 0 && <li className="muted">Add at least 3 players to start.</li>}
          {state.players.map((p) => (
            <li key={p.id} className="player-row">
              <span>{p.name}</span>
              <button className="link-x" onClick={() => dispatch({ type: 'REMOVE_PLAYER', id: p.id })} aria-label={`Remove ${p.name}`}>
                ✕
              </button>
            </li>
          ))}
        </ul>

        <div className="row">
          <input
            className="input"
            placeholder="Player name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && add()}
            data-testid="name-input"
            maxLength={20}
          />
          <Button onClick={add} data-testid="add-player">Add</Button>
        </div>
      </section>

      <section className="card panel">
        <label className="toggle-row">
          <span>
            <strong>Spicy Mode</strong>
            <span className="muted small"> · 18+ humor — playful, not explicit</span>
          </span>
          <input
            type="checkbox"
            checked={state.spicy}
            onChange={() => dispatch({ type: 'TOGGLE_SPICY' })}
            data-testid="spicy-toggle"
          />
        </label>
        <label className="toggle-row" style={{ marginTop: 14 }}>
          <span>
            <strong>Voting Round</strong>
            <span className="muted small"> · {state.votingEnabled ? 'vote to identify the Imposter' : 'just reveal the Imposter at the end'}</span>
          </span>
          <input
            type="checkbox"
            checked={state.votingEnabled}
            onChange={() => dispatch({ type: 'TOGGLE_VOTING' })}
            data-testid="voting-toggle"
          />
        </label>
      </section>

      <Button
        className="cta"
        variant={state.spicy ? 'spicy' : 'primary'}
        disabled={!canStart}
        onClick={() => dispatch({ type: 'START_ROUND' })}
        data-testid="start-round"
      >
        Start Round
      </Button>

      <p className="footnote muted">
        Pass-and-play · everyone uses this device in turn
      </p>
    </div>
  );
}
