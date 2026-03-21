import { GameState, GameStateMachine, GameAction } from '../types';

export const initialGameState: GameStateMachine = {
  currentState: 'idle',
  correctHat: 0,
  score: 0,
  isGameOver: false,
};

export function gameStateReducer(state: GameStateMachine, action: GameAction, guess?: number): GameStateMachine {
  switch (action) {
    case 'start':
      return {
        ...state,
        currentState: 'shuffling',
        correctHat: Math.floor(Math.random() * 3),
        isGameOver: false,
      };
    
    case 'shuffle':
      return {
        ...state,
        currentState: 'shuffling',
        correctHat: Math.floor(Math.random() * 3),
      };
    
    case 'guess':
      if (guess === undefined) return state;
      
      const isCorrect = guess === state.correctHat;
      const newScore = isCorrect ? state.score + 1 : state.score;
      
      return {
        ...state,
        currentState: 'result',
        score: newScore,
      };
    
    case 'reset':
      return initialGameState;
    
    default:
      return state;
  }
}
