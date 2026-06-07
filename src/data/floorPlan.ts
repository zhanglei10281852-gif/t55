import { Room, Wall, Exit, SimulationConfig } from '../types';

export const CANVAS_WIDTH = 900;
export const CANVAS_HEIGHT = 600;

export const PIXELS_PER_METER = 10;

export const DEFAULT_CONFIG: SimulationConfig = {
  totalPeople: 80,
  walkSpeed: 1.2,
  exitRate: 2,
  safeTime: 300,
  pixelsPerMeter: PIXELS_PER_METER,
};

export const ROOMS: Room[] = [
  {
    id: 'office1',
    name: '办公室1',
    x: 60,
    y: 40,
    width: 200,
    height: 150,
    color: '#e8f4fd',
    personCount: 15,
  },
  {
    id: 'office2',
    name: '办公室2',
    x: 280,
    y: 40,
    width: 200,
    height: 150,
    color: '#e8f8e8',
    personCount: 15,
  },
  {
    id: 'office3',
    name: '办公室3',
    x: 500,
    y: 40,
    width: 200,
    height: 150,
    color: '#fff4e6',
    personCount: 15,
  },
  {
    id: 'office4',
    name: '办公室4',
    x: 60,
    y: 270,
    width: 250,
    height: 220,
    color: '#f3e8fd',
    personCount: 15,
  },
  {
    id: 'meeting',
    name: '会议室',
    x: 450,
    y: 270,
    width: 390,
    height: 220,
    color: '#fde8e8',
    personCount: 20,
  },
];

export const WALLS: Wall[] = [
  { x1: 30, y1: 20, x2: 870, y2: 20 },
  { x1: 30, y1: 580, x2: 870, y2: 580 },
  { x1: 30, y1: 20, x2: 30, y2: 580 },
  { x1: 870, y1: 20, x2: 870, y2: 580 },

  { x1: 60, y1: 40, x2: 260, y2: 40 },
  { x1: 60, y1: 190, x2: 260, y2: 190 },
  { x1: 60, y1: 40, x2: 60, y2: 190 },
  { x1: 260, y1: 40, x2: 260, y2: 100 },
  { x1: 260, y1: 140, x2: 260, y2: 190 },

  { x1: 280, y1: 40, x2: 480, y2: 40 },
  { x1: 280, y1: 190, x2: 480, y2: 190 },
  { x1: 280, y1: 40, x2: 280, y2: 100 },
  { x1: 280, y1: 140, x2: 280, y2: 190 },
  { x1: 480, y1: 40, x2: 480, y2: 100 },
  { x1: 480, y1: 140, x2: 480, y2: 190 },

  { x1: 500, y1: 40, x2: 700, y2: 40 },
  { x1: 500, y1: 190, x2: 700, y2: 190 },
  { x1: 500, y1: 40, x2: 500, y2: 100 },
  { x1: 500, y1: 140, x2: 500, y2: 190 },
  { x1: 700, y1: 40, x2: 700, y2: 190 },

  { x1: 60, y1: 270, x2: 310, y2: 270 },
  { x1: 60, y1: 490, x2: 310, y2: 490 },
  { x1: 60, y1: 270, x2: 60, y2: 350 },
  { x1: 60, y1: 410, x2: 60, y2: 490 },
  { x1: 310, y1: 270, x2: 310, y2: 490 },

  { x1: 450, y1: 270, x2: 840, y2: 270 },
  { x1: 450, y1: 490, x2: 840, y2: 490 },
  { x1: 450, y1: 270, x2: 450, y2: 350 },
  { x1: 450, y1: 410, x2: 450, y2: 490 },
  { x1: 840, y1: 270, x2: 840, y2: 490 },
];

export const EXITS: Exit[] = [
  {
    id: 'exit1',
    name: '出口A',
    x: 10,
    y: 250,
    width: 80,
    rate: 2,
  },
  {
    id: 'exit2',
    name: '出口B',
    x: 810,
    y: 510,
    width: 80,
    rate: 2,
  },
];

export const PERSON_COLORS = [
  '#ff6b6b',
  '#4ecdc4',
  '#45b7d1',
  '#96ceb4',
  '#ffeaa7',
  '#dfe6e9',
  '#fd79a8',
  '#a29bfe',
];
