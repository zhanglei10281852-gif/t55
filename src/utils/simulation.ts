import { Person, Exit, Room, SimulationConfig, Point } from '../types';
import { ROOMS, EXITS, PERSON_COLORS, CANVAS_WIDTH, CANVAS_HEIGHT } from '../data/floorPlan';

export function getDistance(p1: Point, p2: Point): number {
  const dx = p1.x - p2.x;
  const dy = p1.y - p2.y;
  return Math.sqrt(dx * dx + dy * dy);
}

export function getExitCenter(exit: Exit): Point {
  if (exit.x < 50) {
    return { x: exit.x, y: exit.y + exit.width / 2 };
  }
  if (exit.x > CANVAS_WIDTH - 100) {
    return { x: exit.x + exit.width, y: exit.y + exit.width / 2 };
  }
  if (exit.y < 50) {
    return { x: exit.x + exit.width / 2, y: exit.y };
  }
  return { x: exit.x + exit.width / 2, y: exit.y + exit.width };
}

export function findNearestExit(person: Point, exits: Exit[]): string {
  let minDist = Infinity;
  let nearestId = exits[0].id;
  
  for (const exit of exits) {
    const center = getExitCenter(exit);
    const dist = getDistance(person, center);
    if (dist < minDist) {
      minDist = dist;
      nearestId = exit.id;
    }
  }
  
  return nearestId;
}

export function generatePeople(config: SimulationConfig): Person[] {
  const people: Person[] = [];
  let id = 0;
  
  const totalRoomPeople = ROOMS.reduce((sum, r) => sum + r.personCount, 0);
  const scale = config.totalPeople / totalRoomPeople;
  
  for (const room of ROOMS) {
    const count = Math.round(room.personCount * scale);
    for (let i = 0; i < count; i++) {
      const padding = 15;
      const x = room.x + padding + Math.random() * (room.width - padding * 2);
      const y = room.y + padding + Math.random() * (room.height - padding * 2);
      
      const person: Person = {
        id: id++,
        x,
        y,
        targetExitId: '',
        speed: config.walkSpeed * config.pixelsPerMeter * (0.8 + Math.random() * 0.4),
        color: PERSON_COLORS[Math.floor(Math.random() * PERSON_COLORS.length)],
        evacuated: false,
        waiting: false,
        waitStartTime: 0,
      };
      
      person.targetExitId = findNearestExit({ x: person.x, y: person.y }, EXITS);
      
      people.push(person);
    }
  }
  
  return people;
}

export function updatePersonPosition(
  person: Person,
  dt: number,
  speedMultiplier: number,
  exits: Exit[],
  people: Person[],
  exitRate: number,
  currentSimTime: number,
  exitToken: number
): { person: Person; evacuated: boolean } {
  if (person.evacuated) {
    return { person, evacuated: false };
  }
  
  const exit = exits.find(e => e.id === person.targetExitId);
  if (!exit) {
    return { person, evacuated: false };
  }
  
  const target = getExitCenter(exit);
  
  const dx = target.x - person.x;
  const dy = target.y - person.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  
  const arriveRadius = 60;
  if (dist <= arriveRadius) {
    if (exitToken >= 1) {
      return { 
        person: { ...person, evacuated: true }, 
        evacuated: true 
      };
    } else {
      return { person, evacuated: false };
    }
  }
  
  const speed = person.speed * speedMultiplier;
  const moveDist = speed * dt;
  
  const boundaryPadding = 32;
  
  if (moveDist >= dist - arriveRadius) {
    const targetDist = dist - arriveRadius;
    const ratio = targetDist / dist;
    let newX = person.x + dx * ratio;
    let newY = person.y + dy * ratio;
    
    newX = Math.max(boundaryPadding, Math.min(CANVAS_WIDTH - boundaryPadding, newX));
    newY = Math.max(boundaryPadding - 5, Math.min(CANVAS_HEIGHT - boundaryPadding + 5, newY));
    
    return { 
      person: { ...person, x: newX, y: newY, waiting: true, waitStartTime: currentSimTime }, 
      evacuated: false 
    };
  }
  
  const ratio = moveDist / dist;
  let newX = person.x + dx * ratio;
  let newY = person.y + dy * ratio;
  
  newX = Math.max(boundaryPadding, Math.min(CANVAS_WIDTH - boundaryPadding, newX));
  newY = Math.max(boundaryPadding - 5, Math.min(CANVAS_HEIGHT - boundaryPadding + 5, newY));
  
  return { 
    person: { ...person, x: newX, y: newY, waiting: false }, 
    evacuated: false 
  };
}

export function getExitQueueCount(
  people: Person[],
  exitId: string,
  exits: Exit[]
): number {
  const exit = exits.find(e => e.id === exitId);
  if (!exit) return 0;
  
  const center = getExitCenter(exit);
  const queueRadius = 60;
  
  return people.filter(p => 
    !p.evacuated && 
    p.targetExitId === exitId && 
    getDistance({ x: p.x, y: p.y }, center) < queueRadius
  ).length;
}

export function canExit(
  person: Person,
  people: Person[],
  exits: Exit[],
  exitRate: number,
  currentTime: number,
  lastExitTimes: Record<string, number[]>
): { canExit: boolean; updatedTimes: Record<string, number[]> } {
  const exit = exits.find(e => e.id === person.targetExitId);
  if (!exit) return { canExit: false, updatedTimes: lastExitTimes };
  
  const center = getExitCenter(exit);
  const dist = getDistance({ x: person.x, y: person.y }, center);
  const arriveRadius = 30;
  
  if (dist > arriveRadius) {
    return { canExit: false, updatedTimes: lastExitTimes };
  }
  
  const times = lastExitTimes[person.targetExitId] || [];
  const recentTimes = times.filter(t => currentTime - t < 1);
  
  if (recentTimes.length < exitRate) {
    const newTimes = [...recentTimes, currentTime];
    return {
      canExit: true,
      updatedTimes: { ...lastExitTimes, [person.targetExitId]: newTimes },
    };
  }
  
  return { canExit: false, updatedTimes: lastExitTimes };
}
