import { useReducer } from 'react';
import { initialState, reducer } from './game/reducer';
import { Lobby } from './screens/Lobby';
import { Reveal } from './screens/Reveal';
import { Clues } from './screens/Clues';
import { Vote } from './screens/Vote';
import { Result } from './screens/Result';

export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);

  return (
    <div className={`app ${state.spicy ? 'spicy-theme' : ''}`}>
      {state.phase === 'LOBBY' && <Lobby state={state} dispatch={dispatch} />}
      {state.phase === 'REVEAL' && <Reveal state={state} dispatch={dispatch} />}
      {state.phase === 'CLUES' && <Clues state={state} dispatch={dispatch} />}
      {state.phase === 'VOTE' && <Vote state={state} dispatch={dispatch} />}
      {state.phase === 'RESULT' && <Result state={state} dispatch={dispatch} />}
    </div>
  );
}
