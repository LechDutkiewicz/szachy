export type ArrowColor = 'g' | 'r' | 'y' | 'b';
export type Arrow = [string, string, ArrowColor?];
export type MarkKind = 'good' | 'bad' | 'hint' | 'area' | 'pulse' | 'sel';

/** one step of a theory animation */
export interface Frame {
  fen?: string; // jump to a position
  move?: string; // play a move in UCI (animated)
  arrows?: Arrow[];
  marks?: Record<string, MarkKind>;
  area?: string; // rectangle "c4:g8" shown as an area mark
  badges?: Record<string, string>;
  say?: string; // caption shown under the board
  ms?: number; // how long to stay on this frame
}

export interface Slide {
  title: string;
  text: string;
  fen: string;
  frames?: Frame[];
}

export interface MoveExercise {
  kind: 'move';
  fen: string;
  task: string;
  /** UCI moves; even indices = player (string or list of accepted moves), odd = opponent reply */
  solution: (string | string[])[];
  /** accept any checkmating move on the last player step */
  anyMate?: boolean;
  hint?: string;
  why?: string;
}

export interface TapExercise {
  kind: 'tap';
  fen: string;
  task: string;
  answer: string[];
  all?: boolean; // all answers must be found
  hint?: string;
  why?: string;
}

export interface DrillExercise {
  kind: 'drill';
  fen: string;
  task: string;
  goal: 'mate' | 'promote';
  maxMoves: number;
  bot: number; // bot rating used for the defence
  hint?: string;
  why?: string;
}

export type Exercise = MoveExercise | TapExercise | DrillExercise;

export interface Lesson {
  id: string;
  title: string;
  icon: string;
  slides: Slide[];
  exercises: Exercise[];
  parent: string; // note for the parent
}

export interface Chapter {
  id: string;
  title: string;
  color: string;
  lessons: Lesson[];
}
