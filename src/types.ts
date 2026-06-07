export interface Point {
  x: number;
  y: number;
}

export interface Room {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  personCount: number;
}

export interface Wall {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface Exit {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  rate: number;
}

export interface Person {
  id: number;
  x: number;
  y: number;
  targetExitId: string;
  speed: number;
  color: string;
  evacuated: boolean;
  waiting: boolean;
  waitStartTime: number;
}

export interface SimulationState {
  status: 'idle' | 'running' | 'paused' | 'finished';
  time: number;
  speedMultiplier: number;
  people: Person[];
  totalPeople: number;
  evacuatedCount: number;
  exitStats: Record<string, { count: number; times: number[] }>;
  progressData: { time: number; count: number }[];
}

export interface SimulationConfig {
  totalPeople: number;
  walkSpeed: number;
  exitRate: number;
  safeTime: number;
  pixelsPerMeter: number;
}
