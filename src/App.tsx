import { useState, useEffect, useRef, useCallback } from "react";
import FloorCanvas from "./components/FloorCanvas";
import ControlPanel from "./components/ControlPanel";
import ResultModal from "./components/ResultModal";
import { SimulationConfig, Person } from "./types";
import { DEFAULT_CONFIG, EXITS } from "./data/floorPlan";
import {
  generatePeople,
  updatePersonPosition,
  getPeopleAtExit,
  getExitCenter,
  getDistance,
} from "./utils/simulation";
import "./App.css";

const FRAME_INTERVAL = 1000 / 60;

function App() {
  const [config, setConfig] = useState<SimulationConfig>(DEFAULT_CONFIG);
  const [status, setStatus] = useState<
    "idle" | "running" | "paused" | "finished"
  >("idle");
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [showResult, setShowResult] = useState(false);
  const [renderTick, setRenderTick] = useState(0);

  const peopleRef = useRef<Person[]>([]);
  const simTimeRef = useRef(0);
  const exitStatsRef = useRef<
    Record<string, { count: number; times: number[] }>
  >({});
  const exitTokensRef = useRef<Record<string, number>>({});
  const progressDataRef = useRef<{ time: number; count: number }[]>([]);
  const progressTimerRef = useRef(0);

  const animationRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number>(0);
  const statusRef = useRef(status);
  const speedRef = useRef(speedMultiplier);
  const configRef = useRef(config);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    speedRef.current = speedMultiplier;
  }, [speedMultiplier]);

  useEffect(() => {
    configRef.current = config;
  }, [config]);

  const initSimulation = useCallback(() => {
    const newPeople = generatePeople(configRef.current);
    peopleRef.current = newPeople;
    simTimeRef.current = 0;

    const stats: Record<string, { count: number; times: number[] }> = {};
    for (const exit of EXITS) {
      stats[exit.id] = { count: 0, times: [] };
    }
    exitStatsRef.current = stats;

    exitTokensRef.current = {};
    for (const exit of EXITS) {
      exitTokensRef.current[exit.id] = 0;
    }

    progressDataRef.current = [{ time: 0, count: 0 }];
    progressTimerRef.current = 0;
    setShowResult(false);
    setStatus("idle");
    setRenderTick((t) => t + 1);
  }, []);

  useEffect(() => {
    initSimulation();
  }, [initSimulation, config]);

  const updateSimulation = useCallback((deltaTime: number) => {
    const simSpeed = speedRef.current;
    const exitRate = configRef.current.exitRate;
    const dt = deltaTime * simSpeed;
    const newSimTime = simTimeRef.current + dt;
    simTimeRef.current = newSimTime;

    let people = [...peopleRef.current];
    const tokens = { ...exitTokensRef.current };

    for (const exit of EXITS) {
      tokens[exit.id] = (tokens[exit.id] || 0) + dt * exitRate;
      if (tokens[exit.id] > exitRate * 2) {
        tokens[exit.id] = exitRate * 2;
      }
    }

    const personIndexMap = new Map<number, number>();
    people.forEach((p, i) => personIndexMap.set(p.id, i));

    for (let i = 0; i < people.length; i++) {
      if (people[i].evacuated) continue;
      people[i] = updatePersonPosition(
        people[i],
        deltaTime,
        simSpeed,
        EXITS,
        newSimTime,
      );
    }

    for (const exit of EXITS) {
      const exitId = exit.id;
      let exitToken = tokens[exitId] || 0;

      const peopleAtExit = getPeopleAtExit(people, exitId, EXITS);

      for (const person of peopleAtExit) {
        if (exitToken >= 1) {
          const idx = personIndexMap.get(person.id);
          if (idx !== undefined) {
            people[idx] = { ...people[idx], evacuated: true };
            exitToken -= 1;

            if (exitStatsRef.current[exitId]) {
              exitStatsRef.current[exitId].count++;
              exitStatsRef.current[exitId].times.push(newSimTime);
            }
          }
        } else {
          break;
        }
      }

      tokens[exitId] = exitToken;
    }

    exitTokensRef.current = tokens;
    peopleRef.current = people;

    (window as any).__debug_sim = {
      time: newSimTime,
      tokens: { ...tokens },
      totalPeople: people.length,
      evacuatedCount: people.filter((p) => p.evacuated).length,
      nonEvacuatedCount: people.filter((p) => !p.evacuated).length,
      exit1People: people.filter(
        (p) => !p.evacuated && p.targetExitId === "exit1",
      ).length,
      exit2People: people.filter(
        (p) => !p.evacuated && p.targetExitId === "exit2",
      ).length,
      exit1Queue: getPeopleAtExit(people, "exit1", EXITS).length,
      exit2Queue: getPeopleAtExit(people, "exit2", EXITS).length,
    };

    progressTimerRef.current++;
    if (progressTimerRef.current >= 10) {
      progressTimerRef.current = 0;
      const evacuatedCount = people.filter((p) => p.evacuated).length;
      progressDataRef.current.push({ time: newSimTime, count: evacuatedCount });
    }

    const totalCount = people.length;
    const evacuatedCount = people.filter((p) => p.evacuated).length;
    if (
      totalCount > 0 &&
      evacuatedCount >= totalCount &&
      statusRef.current === "running"
    ) {
      statusRef.current = "finished";
      setStatus("finished");
      progressDataRef.current.push({ time: newSimTime, count: evacuatedCount });
      setShowResult(true);
    }
  }, []);

  useEffect(() => {
    if (status !== "running") return;

    lastFrameTimeRef.current = performance.now();

    const animate = () => {
      if (statusRef.current !== "running") return;

      const now = performance.now();
      const deltaTime = (now - lastFrameTimeRef.current) / 1000;
      lastFrameTimeRef.current = now;

      if (deltaTime > 0 && deltaTime < 2) {
        updateSimulation(deltaTime);
        setRenderTick((t) => t + 1);
      }

      animationRef.current = window.setTimeout(animate, FRAME_INTERVAL);
    };

    animationRef.current = window.setTimeout(animate, FRAME_INTERVAL);

    return () => {
      if (animationRef.current !== null) {
        clearTimeout(animationRef.current);
        animationRef.current = null;
      }
    };
  }, [status, updateSimulation]);

  const handleStart = () => {
    if (status === "idle" || status === "paused") {
      setStatus("running");
    }
  };

  const handlePause = () => {
    if (status === "running") {
      setStatus("paused");
    }
  };

  const handleReset = () => {
    if (animationRef.current !== null) {
      clearTimeout(animationRef.current);
      animationRef.current = null;
    }
    initSimulation();
  };

  const handleSpeedChange = (speed: number) => {
    setSpeedMultiplier(speed);
  };

  const handleConfigChange = (newConfig: SimulationConfig) => {
    setConfig(newConfig);
  };

  const handleRestart = () => {
    setShowResult(false);
    handleReset();
  };

  const people = peopleRef.current;
  const time = simTimeRef.current;
  const exitStats = exitStatsRef.current;
  const progressData = progressDataRef.current;
  const totalPeople = people.length;
  const evacuatedCount = people.filter((p) => p.evacuated).length;

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>🏢 建筑楼层疏散仿真演示系统</h1>
        <p className="subtitle">消防科普教育工具 - 可视化人员疏散过程</p>
      </header>

      <main className="main-content">
        <div className="canvas-container">
          <div className="canvas-wrapper">
            <FloorCanvas people={people} />
          </div>
          <div className="canvas-footer">
            <span className={`status-badge status-${status}`}>
              {status === "idle" && "准备就绪"}
              {status === "running" && "疏散进行中..."}
              {status === "paused" && "已暂停"}
              {status === "finished" && "疏散完成"}
            </span>
            <span className="people-count">
              剩余人员: {totalPeople - evacuatedCount} 人
            </span>
          </div>
        </div>

        <ControlPanel
          config={config}
          onConfigChange={handleConfigChange}
          status={status}
          time={time}
          evacuatedCount={evacuatedCount}
          totalPeople={totalPeople}
          speedMultiplier={speedMultiplier}
          exitStats={exitStats}
          onStart={handleStart}
          onPause={handlePause}
          onReset={handleReset}
          onSpeedChange={handleSpeedChange}
        />
      </main>

      <ResultModal
        visible={showResult}
        time={time}
        totalPeople={totalPeople}
        exitStats={exitStats}
        progressData={progressData}
        config={config}
        onClose={() => setShowResult(false)}
        onRestart={handleRestart}
      />
    </div>
  );
}

export default App;
