import { SimulationConfig } from '../types';
import { EXITS } from '../data/floorPlan';

interface ControlPanelProps {
  config: SimulationConfig;
  onConfigChange: (config: SimulationConfig) => void;
  status: 'idle' | 'running' | 'paused' | 'finished';
  time: number;
  evacuatedCount: number;
  totalPeople: number;
  speedMultiplier: number;
  exitStats: Record<string, { count: number; times: number[] }>;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  onSpeedChange: (speed: number) => void;
}

export default function ControlPanel({
  config,
  onConfigChange,
  status,
  time,
  evacuatedCount,
  totalPeople,
  speedMultiplier,
  exitStats,
  onStart,
  onPause,
  onReset,
  onSpeedChange,
}: ControlPanelProps) {
  const isRunning = status === 'running';
  const isFinished = status === 'finished';

  return (
    <div className="control-panel">
      <h2>疏散仿真控制面板</h2>

      <div className="panel-section">
        <h3>仿真控制</h3>
        <div className="button-group">
          {!isRunning && !isFinished && (
            <button className="btn btn-primary" onClick={onStart}>
              开始疏散
            </button>
          )}
          {isRunning && (
            <button className="btn btn-warning" onClick={onPause}>
              暂停
            </button>
          )}
          {status === 'paused' && (
            <button className="btn btn-primary" onClick={onStart}>
              继续
            </button>
          )}
          <button className="btn btn-secondary" onClick={onReset}>
            重置
          </button>
        </div>

        <div className="speed-control">
          <label>速度倍率</label>
          <div className="speed-buttons">
            {[1, 2, 5].map((speed) => (
              <button
                key={speed}
                className={`btn-speed ${speedMultiplier === speed ? 'active' : ''}`}
                onClick={() => onSpeedChange(speed)}
              >
                {speed}x
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="panel-section">
        <h3>实时统计</h3>
        <div className="stats-grid">
          <div className="stat-item">
            <span className="stat-label">已疏散</span>
            <span className="stat-value">{evacuatedCount} / {totalPeople}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">耗时</span>
            <span className="stat-value">{time.toFixed(1)} 秒</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">疏散率</span>
            <span className="stat-value">
              {totalPeople > 0 ? ((evacuatedCount / totalPeople) * 100).toFixed(1) : 0}%
            </span>
          </div>
        </div>

        <div className="exit-stats">
          <h4>各出口通过人数</h4>
          {EXITS.map((exit) => (
            <div key={exit.id} className="exit-stat-row">
              <span className="exit-name">{exit.name}</span>
              <span className="exit-count">
                {exitStats[exit.id]?.count || 0} 人
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="panel-section">
        <h3>参数设置</h3>
        <div className="form-group">
          <label>总人数</label>
          <input
            type="number"
            min="10"
            max="500"
            value={config.totalPeople}
            onChange={(e) => onConfigChange({ ...config, totalPeople: Number(e.target.value) })}
            disabled={status === 'running'}
          />
        </div>

        <div className="form-group">
          <label>行走速度 (m/s)</label>
          <input
            type="number"
            min="0.5"
            max="3"
            step="0.1"
            value={config.walkSpeed}
            onChange={(e) => onConfigChange({ ...config, walkSpeed: Number(e.target.value) })}
            disabled={status === 'running'}
          />
        </div>

        <div className="form-group">
          <label>出口通行速率 (人/秒)</label>
          <input
            type="number"
            min="0.5"
            max="10"
            step="0.5"
            value={config.exitRate}
            onChange={(e) => onConfigChange({ ...config, exitRate: Number(e.target.value) })}
            disabled={status === 'running'}
          />
        </div>

        <div className="form-group">
          <label>安全时间 (秒)</label>
          <input
            type="number"
            min="60"
            max="600"
            step="10"
            value={config.safeTime}
            onChange={(e) => onConfigChange({ ...config, safeTime: Number(e.target.value) })}
            disabled={status === 'running'}
          />
        </div>

        <p className="hint">修改参数后请点击"重置"生效</p>
      </div>

      <div className="panel-section legend">
        <h3>图例说明</h3>
        <div className="legend-item">
          <span className="legend-color exit-color"></span>
          <span>安全出口</span>
        </div>
        <div className="legend-item">
          <span className="legend-dot person-dot"></span>
          <span>待疏散人员</span>
        </div>
        <div className="legend-item">
          <span className="legend-line wall-line"></span>
          <span>墙体</span>
        </div>
      </div>
    </div>
  );
}
