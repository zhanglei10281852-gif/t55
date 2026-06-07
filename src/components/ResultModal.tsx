import { SimulationConfig } from '../types';
import { EXITS } from '../data/floorPlan';
import EvacuationChart from './EvacuationChart';

interface ResultModalProps {
  visible: boolean;
  time: number;
  totalPeople: number;
  exitStats: Record<string, { count: number; times: number[] }>;
  progressData: { time: number; count: number }[];
  config: SimulationConfig;
  onClose: () => void;
  onRestart: () => void;
}

export default function ResultModal({
  visible,
  time,
  totalPeople,
  exitStats,
  progressData,
  config,
  onClose,
  onRestart,
}: ResultModalProps) {
  if (!visible) return null;

  const isSafe = time <= config.safeTime;
  const maxExitCount = Math.max(...EXITS.map(e => exitStats[e.id]?.count || 0));

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>疏散仿真结果</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          <div className={`result-summary ${isSafe ? 'safe' : 'danger'}`}>
            <div className="summary-item">
              <span className="summary-label">总疏散时间</span>
              <span className="summary-value">{time.toFixed(1)} 秒</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">安全标准</span>
              <span className="summary-value">{config.safeTime} 秒</span>
            </div>
            <div className="summary-item status">
              <span className="summary-label">状态</span>
              <span className={`summary-value status-badge ${isSafe ? 'safe' : 'danger'}`}>
                {isSafe ? '✓ 安全时间内' : '✗ 超时！'}
              </span>
            </div>
          </div>

          <div className="exit-result-section">
            <h3>各出口疏散情况</h3>
            <div className="exit-results">
              {EXITS.map((exit) => {
                const stat = exitStats[exit.id] || { count: 0, times: [] };
                const percentage = totalPeople > 0 ? ((stat.count / totalPeople) * 100).toFixed(1) : 0;
                return (
                  <div key={exit.id} className="exit-result-card">
                    <div className="exit-result-name">{exit.name}</div>
                    <div className="exit-result-count">{stat.count} 人</div>
                    <div className="exit-result-percent">占比 {percentage}%</div>
                    <div className="exit-result-bar">
                      <div
                        className="exit-result-bar-fill"
                        style={{ width: `${maxExitCount > 0 ? (stat.count / maxExitCount) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="chart-section">
            <h3>疏散进度图表</h3>
            <EvacuationChart
              progressData={progressData}
              exitStats={exitStats}
              totalPeople={totalPeople}
              maxTime={time}
            />
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-primary" onClick={onRestart}>
            重新仿真
          </button>
          <button className="btn btn-secondary" onClick={onClose}>
            关闭
          </button>
        </div>
      </div>
    </div>
  );
}
