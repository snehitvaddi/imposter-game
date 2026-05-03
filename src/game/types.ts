import type { WordPair } from '../data/wordPairs';

export type Phase = 'LOBBY' | 'REVEAL' | 'CLUES' | 'VOTE' | 'RESULT';

export type Player = {
  id: string;
  name: string;
};

export type Round = {
  pair: WordPair;
  imposterId: string;
  startingPlayerId: string;
  pool: WordPair[]; // remaining pairs in current pool (without consumed pair)
  spicy: boolean;
};

export type VoteState = {
  votes: Record<string, string>; // voterId -> targetId
  currentVoterIndex: number;
  order: string[]; // playerIds order for voting
  candidates?: string[]; // for tie-break re-vote
};

export type RevealState = {
  index: number; // current player whose turn to reveal
  revealed: boolean; // whether the word is currently shown
};

export type CluesState = {
  index: number; // pointer in clueOrder
  pass: 1 | 2;
  order: string[]; // playerIds in clue order
};

export type ResultState = {
  accusedId: string | null;
  imposterCaught: boolean;
  imposterGuess?: { choices: string[]; correct: boolean | null };
  outcome: 'GROUP' | 'IMPOSTER' | null;
};

export type GameState = {
  phase: Phase;
  players: Player[];
  spicy: boolean;
  votingEnabled: boolean;
  round: Round | null;
  reveal: RevealState | null;
  clues: CluesState | null;
  vote: VoteState | null;
  result: ResultState | null;
  poolNormal: WordPair[];
  poolSpicy: WordPair[];
};

export type Action =
  | { type: 'ADD_PLAYER'; name: string }
  | { type: 'REMOVE_PLAYER'; id: string }
  | { type: 'TOGGLE_SPICY' }
  | { type: 'TOGGLE_VOTING' }
  | { type: 'START_ROUND' }
  | { type: 'REVEAL_TOGGLE' }
  | { type: 'REVEAL_NEXT' }
  | { type: 'CLUE_NEXT' }
  | { type: 'GOTO_VOTE' }
  | { type: 'CAST_VOTE'; targetId: string }
  | { type: 'IMPOSTER_GUESS'; word: string }
  | { type: 'NEXT_ROUND' }
  | { type: 'BACK_TO_LOBBY' };
