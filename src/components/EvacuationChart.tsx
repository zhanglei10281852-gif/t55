import { useRef, useEffect } from 'react';
import { EXITS } from '../data/floorPlan';

interface EvacuationChartProps {
  progressData: { time: number; count: number }[];
  exitStats: Record<string, { count: number; times: number[] }>;
  totalPeople: number;
  maxTime: number;
}

export default function EvacuationChart({
  progressData,
  exitStats,
  totalPeople,
  maxTime,
}: EvacuationChartProps) {
  const barCanvasRef = useRef<HTMLCanvasElement>(null);
  const lineCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const barCanvas = barCanvasRef.current;
    if (!barCanvas) return;
    const barCtx = barCanvas.getContext('2d');
    if (!barCtx) return;

    const barWidth = barCanvas.width;
    const barHeight = barCanvas.height;

    barCtx.clearRect(0, 0, barWidth, barHeight);

    const padding = { top: 30, right: 20, bottom: 40, left: 50 };
    const chartWidth = barWidth - padding.left - padding.right;
    const chartHeight = barHeight - padding.top - padding.bottom;

    const barCount = EXITS.length;
    const barGap = chartWidth * 0.4;
    const eachBarWidth = (chartWidth - barGap) / barCount;

    const maxCount = Math.max(...EXITS.map(e => exitStats[e.id]?.count || 0), 1);
    const yScale = chartHeight / maxCount;

    barCtx.strokeStyle = '#e5e7eb';
    barCtx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const y = padding.top + (chartHeight / 5) * i;
      barCtx.beginPath();
      barCtx.moveTo(padding.left, y);
      barCtx.lineTo(barWidth - padding.right, y);
      barCtx.stroke();

      barCtx.fillStyle = '#6b7280';
      barCtx.font = '11px sans-serif';
      barCtx.textAlign = 'right';
      barCtx.textBaseline = 'middle';
      const value = Math.round(maxCount - (maxCount / 5) * i);
      barCtx.fillText(value.toString(), padding.left - 8, y);
    }

    const colors = ['#22c55e', '#3b82f6'];

    EXITS.forEach((exit, index) => {
      const count = exitStats[exit.id]?.count || 0;
      const barHeightVal = count * yScale;
      const x = padding.left + index * (eachBarWidth + barGap / (barCount - 1 || 1));
      const y = padding.top + chartHeight - barHeightVal;

      const gradient = barCtx.createLinearGradient(x, y, x, y + barHeightVal);
      gradient.addColorStop(0, colors[index % colors.length]);
      gradient.addColorStop(1, colors[index % colors.length] + '88');

      barCtx.fillStyle = gradient;
      barCtx.fillRect(x, y, eachBarWidth, barHeightVal);

      barCtx.fillStyle = '#374151';
      barCtx.font = 'bold 12px sans-serif';
      barCtx.textAlign = 'center';
      barCtx.textBaseline = 'bottom';
      barCtx.fillText(`${count}人`, x + eachBarWidth / 2, y - 5);

      barCtx.fillStyle = '#374151';
      barCtx.font = '12px sans-serif';
      barCtx.fillText(exit.name, x + eachBarWidth / 2, barHeight - padding.bottom + 20);
    });

    barCtx.fillStyle = '#1f2937';
    barCtx.font = 'bold 13px sans-serif';
    barCtx.textAlign = 'center';
    barCtx.fillText('各出口疏散人数对比', barWidth / 2, 15);

  }, [exitStats]);

  useEffect(() => {
    const lineCanvas = lineCanvasRef.current;
    if (!lineCanvas) return;
    const lineCtx = lineCanvas.getContext('2d');
    if (!lineCtx) return;

    const lineWidth = lineCanvas.width;
    const lineHeight = lineCanvas.height;

    lineCtx.clearRect(0, 0, lineWidth, lineHeight);

    const padding = { top: 30, right: 20, bottom: 40, left: 50 };
    const chartWidth = lineWidth - padding.left - padding.right;
    const chartHeight = lineHeight - padding.top - padding.bottom;

    const xMax = Math.max(maxTime, 1);
    const yMax = Math.max(totalPeople, 1);

    lineCtx.strokeStyle = '#e5e7eb';
    lineCtx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const y = padding.top + (chartHeight / 5) * i;
      lineCtx.beginPath();
      lineCtx.moveTo(padding.left, y);
      lineCtx.lineTo(lineWidth - padding.right, y);
      lineCtx.stroke();

      lineCtx.fillStyle = '#6b7280';
      lineCtx.font = '11px sans-serif';
      lineCtx.textAlign = 'right';
      lineCtx.textBaseline = 'middle';
      const value = Math.round(yMax - (yMax / 5) * i);
      lineCtx.fillText(value.toString(), padding.left - 8, y);
    }

    for (let i = 0; i <= 5; i++) {
      const x = padding.left + (chartWidth / 5) * i;
      lineCtx.fillStyle = '#6b7280';
      lineCtx.font = '11px sans-serif';
      lineCtx.textAlign = 'center';
      lineCtx.textBaseline = 'top';
      const value = ((xMax / 5) * i).toFixed(0);
      lineCtx.fillText(value + 's', x, lineHeight - padding.bottom + 8);
    }

    if (progressData.length > 1) {
      lineCtx.beginPath();
      lineCtx.strokeStyle = '#3b82f6';
      lineCtx.lineWidth = 2;

      progressData.forEach((point, index) => {
        const x = padding.left + (point.time / xMax) * chartWidth;
        const y = padding.top + chartHeight - (point.count / yMax) * chartHeight;

        if (index === 0) {
          lineCtx.moveTo(x, y);
        } else {
          lineCtx.lineTo(x, y);
        }
      });

      lineCtx.stroke();

      const gradient = lineCtx.createLinearGradient(0, padding.top, 0, padding.top + chartHeight);
      gradient.addColorStop(0, 'rgba(59, 130, 246, 0.3)');
      gradient.addColorStop(1, 'rgba(59, 130, 246, 0)');

      lineCtx.beginPath();
      lineCtx.moveTo(padding.left, padding.top + chartHeight);
      progressData.forEach((point) => {
        const x = padding.left + (point.time / xMax) * chartWidth;
        const y = padding.top + chartHeight - (point.count / yMax) * chartHeight;
        lineCtx.lineTo(x, y);
      });
      lineCtx.lineTo(padding.left + chartWidth, padding.top + chartHeight);
      lineCtx.closePath();
      lineCtx.fillStyle = gradient;
      lineCtx.fill();
    }

    lineCtx.fillStyle = '#1f2937';
    lineCtx.font = 'bold 13px sans-serif';
    lineCtx.textAlign = 'center';
    lineCtx.fillText('疏散进度曲线', lineWidth / 2, 15);

    lineCtx.fillStyle = '#6b7280';
    lineCtx.font = '11px sans-serif';
    lineCtx.fillText('时间(秒)', lineWidth / 2, lineHeight - 8);

  }, [progressData, totalPeople, maxTime]);

  return (
    <div className="charts-container">
      <div className="chart-wrapper">
        <canvas
          ref={barCanvasRef}
          width={320}
          height={200}
          className="chart-canvas"
        />
      </div>
      <div className="chart-wrapper">
        <canvas
          ref={lineCanvasRef}
          width={320}
          height={200}
          className="chart-canvas"
        />
      </div>
    </div>
  );
}
