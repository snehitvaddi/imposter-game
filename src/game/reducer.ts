import { normalPairs, spicyPairs, type WordPair } from '../data/wordPairs';
import { pick, shuffle, uid } from './random';
import type { Action, GameState, Player } from './types';

export const initialState: GameState = {
  phase: 'LOBBY',
  players: [],
  spicy: false,
  votingEnabled: false,
  round: null,
  reveal: null,
  clues: null,
  vote: null,
  result: null,
  poolNormal: shuffle(normalPairs),
  poolSpicy: shuffle(spicyPairs),
};

function takePair(state: GameState, spicy: boolean): { pair: WordPair; nextNormal: WordPair[]; nextSpicy: WordPair[] } {
  let normal = state.poolNormal;
  let sp = state.poolSpicy;
  if (spicy) {
    if (sp.length === 0) sp = shuffle(spicyPairs);
    const [pair, ...rest] = sp;
    return { pair, nextNormal: normal, nextSpicy: rest };
  } else {
    if (normal.length === 0) normal = shuffle(normalPairs);
    const [pair, ...rest] = normal;
    return { pair, nextNormal: rest, nextSpicy: sp };
  }
}

function startRound(state: GameState): GameState {
  if (state.players.length < 3) return state;
  const { pair, nextNormal, nextSpicy } = takePair(state, state.spicy);
  const imposter = pick(state.players);
  const startingPlayer = pick(state.players);
  const order = shuffle(state.players).map((p) => p.id);
  return {
    ...state,
    phase: 'REVEAL',
    poolNormal: nextNormal,
    poolSpicy: nextSpicy,
    round: {
      pair,
      imposterId: imposter.id,
      startingPlayerId: startingPlayer.id,
      pool: [],
      spicy: state.spicy,
    },
    reveal: { index: 0, revealed: false },
    clues: { index: 0, pass: 1, order: [startingPlayer.id, ...order.filter((id) => id !== startingPlayer.id)] },
    vote: null,
    result: null,
  };
}

function endClues(state: GameState): GameState {
  if (state.votingEnabled) {
    return {
      ...state,
      phase: 'VOTE',
      clues: null,
      vote: { votes: {}, currentVoterIndex: 0, order: shuffle(state.players).map((p) => p.id) },
    };
  }
  // No voting — go straight to a reveal-only result
  return {
    ...state,
    phase: 'RESULT',
    clues: null,
    result: { accusedId: null, imposterCaught: false, outcome: null },
  };
}

function tally(votes: Record<string, string>): { topIds: string[]; counts: Record<string, number> } {
  const counts: Record<string, number> = {};
  for (const target of Object.values(votes)) counts[target] = (counts[target] ?? 0) + 1;
  let max = 0;
  for (const c of Object.values(counts)) if (c > max) max = c;
  const topIds = Object.entries(counts).filter(([, c]) => c === max).map(([id]) => id);
  return { topIds, counts };
}

export function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'ADD_PLAYER': {
      const name = action.name.trim();
      if (!name) return state;
      // disallow exact duplicates (case-insensitive)
      if (state.players.some((p) => p.name.toLowerCase() === name.toLowerCase())) return state;
      const player: Player = { id: uid(), name };
      return { ...state, players: [...state.players, player] };
    }
    case 'REMOVE_PLAYER':
      return { ...state, players: state.players.filter((p) => p.id !== action.id) };
    case 'TOGGLE_SPICY':
      return { ...state, spicy: !state.spicy };
    case 'TOGGLE_VOTING':
      return { ...state, votingEnabled: !state.votingEnabled };
    case 'START_ROUND':
      return startRound(state);
    case 'REVEAL_TOGGLE':
      if (!state.reveal) return state;
      return { ...state, reveal: { ...state.reveal, revealed: !state.reveal.revealed } };
    case 'REVEAL_NEXT': {
      if (!state.reveal) return state;
      const next = state.reveal.index + 1;
      if (next >= state.players.length) {
        return { ...state, phase: 'CLUES', reveal: null };
      }
      return { ...state, reveal: { index: next, revealed: false } };
    }
    case 'CLUE_NEXT': {
      if (!state.clues) return state;
      const total = state.clues.order.length;
      const next = state.clues.index + 1;
      if (next >= total) {
        if (state.clues.pass === 1) {
          return { ...state, clues: { ...state.clues, index: 0, pass: 2 } };
        }
        return endClues(state);
      }
      return { ...state, clues: { ...state.clues, index: next } };
    }
    case 'GOTO_VOTE': {
      return endClues(state);
    }
    case 'CAST_VOTE': {
      if (!state.vote || !state.round) return state;
      const voterId = state.vote.order[state.vote.currentVoterIndex];
      const votes = { ...state.vote.votes, [voterId]: action.targetId };
      const nextIndex = state.vote.currentVoterIndex + 1;
      const candidates = state.vote.candidates;
      const totalVoters = candidates ? state.vote.order.length : state.players.length;
      if (nextIndex < totalVoters) {
        return { ...state, vote: { ...state.vote, votes, currentVoterIndex: nextIndex } };
      }
      // All votes cast — tally
      const { topIds } = tally(votes);
      if (topIds.length > 1) {
        // Tie — re-vote between tied players
        return {
          ...state,
          vote: {
            votes: {},
            currentVoterIndex: 0,
            order: shuffle(state.players).map((p) => p.id),
            candidates: topIds,
          },
        };
      }
      const accusedId = topIds[0];
      const imposterCaught = accusedId === state.round.imposterId;
      if (imposterCaught) {
        // Imposter guesses Main Word from a small shuffled list
        const decoys = shuffle(state.poolNormal.concat(state.poolSpicy)).slice(0, 4).map((p) => p.main);
        const choices = shuffle([state.round.pair.main, ...decoys.filter((d) => d !== state.round!.pair.main)]).slice(0, 5);
        if (!choices.includes(state.round.pair.main)) choices[0] = state.round.pair.main;
        return {
          ...state,
          phase: 'RESULT',
          result: {
            accusedId,
            imposterCaught: true,
            imposterGuess: { choices: shuffle(choices), correct: null },
            outcome: null,
          },
        };
      }
      return {
        ...state,
        phase: 'RESULT',
        result: { accusedId, imposterCaught: false, outcome: 'IMPOSTER' },
      };
    }
    case 'IMPOSTER_GUESS': {
      if (!state.result || !state.round) return state;
      const correct = action.word === state.round.pair.main;
      return {
        ...state,
        result: {
          ...state.result,
          imposterGuess: { choices: state.result.imposterGuess?.choices ?? [], correct },
          outcome: correct ? 'IMPOSTER' : 'GROUP',
        },
      };
    }
    case 'NEXT_ROUND':
      return startRound({ ...state, phase: 'LOBBY', round: null, reveal: null, clues: null, vote: null, result: null });
    case 'BACK_TO_LOBBY':
      return { ...state, phase: 'LOBBY', round: null, reveal: null, clues: null, vote: null, result: null };
  }
}
