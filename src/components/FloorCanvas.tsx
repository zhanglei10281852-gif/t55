import { useRef, useEffect } from 'react';
import { Person } from '../types';
import { ROOMS, WALLS, EXITS, CANVAS_WIDTH, CANVAS_HEIGHT } from '../data/floorPlan';
import { getExitCenter } from '../utils/simulation';

interface FloorCanvasProps {
  people: Person[];
}

export default function FloorCanvas({ people }: FloorCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.fillStyle = '#f5f5f5';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    for (const room of ROOMS) {
      ctx.fillStyle = room.color;
      ctx.fillRect(room.x, room.y, room.width, room.height);

      ctx.fillStyle = '#333';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(room.name, room.x + room.width / 2, room.y + room.height / 2 - 10);
      
      ctx.font = '12px sans-serif';
      ctx.fillStyle = '#666';
      const count = people.filter(p => 
        p.x >= room.x && p.x <= room.x + room.width &&
        p.y >= room.y && p.y <= room.y + room.height &&
        !p.evacuated
      ).length;
      ctx.fillText(`${count}人`, room.x + room.width / 2, room.y + room.height / 2 + 12);
    }

    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';

    for (const wall of WALLS) {
      ctx.beginPath();
      ctx.moveTo(wall.x1, wall.y1);
      ctx.lineTo(wall.x2, wall.y2);
      ctx.stroke();
    }

    for (const exit of EXITS) {
      const center = getExitCenter(exit);
      
      ctx.fillStyle = '#22c55e';
      ctx.strokeStyle = '#16a34a';
      ctx.lineWidth = 2;

      if (exit.x < 50) {
        ctx.fillRect(exit.x, exit.y, 15, exit.width);
        ctx.strokeRect(exit.x, exit.y, 15, exit.width);
      } else if (exit.x > CANVAS_WIDTH - 100) {
        ctx.fillRect(exit.x + exit.width - 15, exit.y, 15, exit.width);
        ctx.strokeRect(exit.x + exit.width - 15, exit.y, 15, exit.width);
      } else if (exit.y < 50) {
        ctx.fillRect(exit.x, exit.y, exit.width, 15);
        ctx.strokeRect(exit.x, exit.y, exit.width, 15);
      } else {
        ctx.fillRect(exit.x, exit.y + exit.width - 15, exit.width, 15);
        ctx.strokeRect(exit.x, exit.y + exit.width - 15, exit.width, 15);
      }

      ctx.fillStyle = '#166534';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      if (exit.x < 50) {
        ctx.fillText(exit.name, center.x + 25, center.y);
      } else if (exit.x > CANVAS_WIDTH - 100) {
        ctx.fillText(exit.name, center.x - 25, center.y);
      } else if (exit.y < 50) {
        ctx.fillText(exit.name, center.x, center.y + 25);
      } else {
        ctx.fillText(exit.name, center.x, center.y - 25);
      }

      ctx.strokeStyle = 'rgba(34, 197, 94, 0.3)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(center.x, center.y, 60, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    for (const person of people) {
      if (person.evacuated) continue;

      ctx.fillStyle = person.color;
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1;

      ctx.beginPath();
      ctx.arc(person.x, person.y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

  }, [people]);

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_WIDTH}
      height={CANVAS_HEIGHT}
      className="floor-canvas"
    />
  );
}
