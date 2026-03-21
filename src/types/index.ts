export type GameState = 'idle' | 'shuffling' | 'guessing' | 'result';

export interface GameStateMachine {
  currentState: GameState;
  correctHat: number;
  score: number;
  isGameOver: boolean;
}

export type GameAction = 'start' | 'shuffle' | 'guess' | 'reset';
