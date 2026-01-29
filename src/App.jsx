import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import './index.css';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  ResponsiveContainer, ReferenceLine
} from 'recharts';

// ============ CONSTANTS ============
const CONSTANTS = {
  ROOM_VOLUME: 150,
  HEAT_PER_PERSON: 100,
  CO2_RATE_PER_PERSON: 0.15,
  TEMP_MIN: 16, TEMP_MAX: 24.5,
  HUMIDITY_MIN: 20, HUMIDITY_MAX: 82,
  CO2_MAX: 2000,
};

// ============ MAIN APP ============
function App() {
  const [isRunning, setIsRunning] = useState(true);
  const [controlMode, setControlMode] = useState('MANUAL');
  const [tick, setTick] = useState(0);

  // State refs for simulation (to avoid stale closures)
  const stateRef = useRef({
    temperature: 22,
    humidity: 50,
    co2: 450,
    energy: 0,
    simTime: 0,
  });

  // Controls
  const [heating, setHeating] = useState(0);
  const [cooling, setCooling] = useState(0);
  const [airflow, setAirflow] = useState(0.5);
  const [occupants, setOccupants] = useState(25);
  const [outdoorTemp, setOutdoorTemp] = useState(10);
  const [outdoorHumidity, setOutdoorHumidity] = useState(60);

  // History for graphs - use ref to avoid re-renders affecting loop
  const historyRef = useRef([]);
  const [history, setHistory] = useState([]);

  // Display state (updated from ref)
  const [displayState, setDisplayState] = useState({ ...stateRef.current });

  // Control refs
  const controlsRef = useRef({ heating, cooling, airflow, occupants, outdoorTemp, outdoorHumidity });
  useEffect(() => {
    controlsRef.current = { heating, cooling, airflow, occupants, outdoorTemp, outdoorHumidity };
  }, [heating, cooling, airflow, occupants, outdoorTemp, outdoorHumidity]);

  // ===== SIMULATION LOOP =====
  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      const dt = 1; // 1 second per tick
      const state = stateRef.current;
      const controls = controlsRef.current;

      // Get active HVAC (auto modes override manual)
      let activeHeating = controls.heating;
      let activeCooling = controls.cooling;
      let activeAirflow = controls.airflow;

      if (controlMode === 'RULE_BASED') {
        if (state.temperature < 18) { activeHeating = 3500; activeCooling = 0; }
        else if (state.temperature > 23) { activeCooling = 3500; activeHeating = 0; }
        else { activeHeating = 0; activeCooling = 0; }
        activeAirflow = state.co2 > 1000 ? 1.5 : 0.4;
      } else if (controlMode === 'PID') {
        const tempError = 21 - state.temperature;
        activeHeating = tempError > 0 ? Math.min(5000, tempError * 1200) : 0;
        activeCooling = tempError < 0 ? Math.min(5000, -tempError * 1200) : 0;
        activeAirflow = Math.min(2, 0.3 + Math.max(0, (state.co2 - 600) / 800));
      } else if (controlMode === 'SMART') {
        if (state.temperature < 19) activeHeating = 2000;
        else if (state.temperature > 22.5) activeCooling = 2000;
        else { activeHeating = 0; activeCooling = 0; }
        activeAirflow = state.co2 > 1200 ? 1.2 : 0.3;
      }

      // Update slider display for auto modes
      if (controlMode !== 'MANUAL') {
        setHeating(activeHeating);
        setCooling(activeCooling);
        setAirflow(activeAirflow);
      }

      // ===== PHYSICS =====
      const { occupants: occ, outdoorTemp: outT, outdoorHumidity: outH } = controls;

      // Temperature physics
      const occupantHeat = occ * CONSTANTS.HEAT_PER_PERSON;
      const hvacPower = activeHeating - activeCooling;
      const wallLoss = (state.temperature - outT) * 30;
      const ventLoss = activeAirflow * 1200 * (state.temperature - outT) * 0.001;
      const totalHeat = hvacPower + occupantHeat - wallLoss - ventLoss;
      const newTemp = state.temperature + totalHeat / (CONSTANTS.ROOM_VOLUME * 1200) * dt;

      // Humidity physics
      const mixRate = activeAirflow / CONSTANTS.ROOM_VOLUME;
      const newHumidity = state.humidity + (occ * 0.03 + (outH - state.humidity) * mixRate * 3) * dt;

      // CO2 physics
      const co2Gen = occ * CONSTANTS.CO2_RATE_PER_PERSON;
      const co2Loss = (state.co2 - 400) * mixRate * 4;
      const newCO2 = state.co2 + (co2Gen - co2Loss) * dt;

      // Energy consumption
      const powerUsed = (activeHeating + activeCooling + activeAirflow * 200) / 3600 * dt;

      // Update state ref
      stateRef.current = {
        temperature: Math.max(-15, Math.min(45, newTemp)),
        humidity: Math.max(0, Math.min(100, newHumidity)),
        co2: Math.max(350, Math.min(5000, newCO2)),
        energy: state.energy + powerUsed,
        simTime: state.simTime + dt,
      };

      // Add to history
      const historyPoint = {
        time: stateRef.current.simTime,
        temp: parseFloat(stateRef.current.temperature.toFixed(1)),
        humidity: parseFloat(stateRef.current.humidity.toFixed(0)),
        co2: Math.round(stateRef.current.co2),
        energy: parseFloat(stateRef.current.energy.toFixed(1)),
      };

      historyRef.current = [...historyRef.current.slice(-99), historyPoint];

      // Update display and history state
      setDisplayState({ ...stateRef.current });
      setHistory([...historyRef.current]);
      setTick(t => t + 1);

    }, 100); // 100ms = 10 updates per second

    return () => clearInterval(interval);
  }, [isRunning, controlMode]);

  // Reset
  const reset = useCallback(() => {
    stateRef.current = {
      temperature: 22,
      humidity: 50,
      co2: 450,
      energy: 0,
      simTime: 0,
    };
    historyRef.current = [];
    setHistory([]);
    setDisplayState({ ...stateRef.current });
    setHeating(0);
    setCooling(0);
    setAirflow(0.5);
  }, []);

  // Insights
  const insights = useMemo(() => {
    const s = displayState;
    const list = [];

    if (s.co2 > CONSTANTS.CO2_MAX)
      list.push({ type: 'danger', text: `⚠️ CO₂ CRITICAL: ${Math.round(s.co2)} ppm - Increase ventilation!` });
    else if (s.co2 > 1200)
      list.push({ type: 'warning', text: `CO₂ elevated: ${Math.round(s.co2)} ppm` });

    if (s.temperature > CONSTANTS.TEMP_MAX)
      list.push({ type: 'warning', text: `Too hot: ${s.temperature.toFixed(1)}°C - Cooling needed` });
    else if (s.temperature < CONSTANTS.TEMP_MIN)
      list.push({ type: 'warning', text: `Too cold: ${s.temperature.toFixed(1)}°C - Heating needed` });

    if (heating > 500)
      list.push({ type: 'info', text: `🔥 Heating: ${(heating / 1000).toFixed(1)} kW` });
    if (cooling > 500)
      list.push({ type: 'info', text: `❄️ Cooling: ${(cooling / 1000).toFixed(1)} kW` });
    if (airflow > 0.8)
      list.push({ type: 'info', text: `💨 High airflow: ${airflow.toFixed(1)} m³/s` });

    if (list.length === 0)
      list.push({ type: 'success', text: '✓ All systems optimal' });

    return list;
  }, [displayState, heating, cooling, airflow]);

  // Temperature color for room
  const getTempBg = () => {
    const t = displayState.temperature;
    if (t < 16) return 'linear-gradient(135deg, #93c5fd 0%, #dbeafe 100%)';
    if (t > 25) return 'linear-gradient(135deg, #fca5a5 0%, #fee2e2 100%)';
    if (t >= 18 && t <= 24) return 'linear-gradient(135deg, #86efac 0%, #dcfce7 100%)';
    return 'linear-gradient(135deg, #fde68a 0%, #fef3c7 100%)';
  };

  const formatTime = (s) => {
    const mins = Math.floor(s / 60);
    const secs = Math.floor(s % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="app-container">
      {/* HEADER */}
      <header className="header">
        <div className="header-title">
          <span>🌡️</span> ThermoCraft Simulator
        </div>
        <div className="header-controls">
          <div className="sim-clock">{formatTime(displayState.simTime)}</div>
          <button className="btn btn-icon" onClick={() => setIsRunning(!isRunning)}>
            {isRunning ? '⏸️' : '▶️'}
          </button>
          <button className="btn btn-icon" onClick={reset}>🔄</button>
          <div className="mode-switcher">
            {['MANUAL', 'RULE_BASED', 'PID', 'SMART'].map(m => (
              <button key={m} className={`mode-btn ${controlMode === m ? 'active' : ''}`} onClick={() => setControlMode(m)}>
                {m.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="main-content">
        {/* LEFT: ROOM + CONTROLS */}
        <div className="panel">
          <h2 className="panel-title">🏫 Classroom ({displayState.temperature.toFixed(1)}°C)</h2>

          {/* 2D ROOM */}
          <div className="room-2d" style={{ background: getTempBg() }}>
            {/* HVAC Unit */}
            <div className="room-hvac">
              <div className={`hvac-body ${heating > 500 ? 'heating' : cooling > 500 ? 'cooling' : ''}`}>
                HVAC
                {heating > 500 && <span className="hvac-flame">🔥</span>}
                {cooling > 500 && <span className="hvac-snow">❄️</span>}
              </div>
              {airflow > 0.2 && (
                <div className="hvac-airflow">
                  {[...Array(Math.min(8, Math.ceil(airflow * 4)))].map((_, i) => (
                    <div key={i} className="air-arrow" style={{
                      animationDelay: `${i * 0.15}s`,
                      animationDuration: `${0.8 / Math.max(0.5, airflow)}s`
                    }}>↓</div>
                  ))}
                </div>
              )}
            </div>

            {/* Window with heat transfer arrows */}
            <div className="room-window">
              <div className="window-label">🪟 WINDOW</div>
              <div className="window-temp">{outdoorTemp}°C</div>
              <div className="heat-arrows">
                {displayState.temperature > outdoorTemp ? (
                  <span className="heat-out">→→</span>
                ) : displayState.temperature < outdoorTemp ? (
                  <span className="heat-in">←←</span>
                ) : null}
              </div>
            </div>

            {/* Door */}
            <div className="room-door">🚪</div>

            {/* Occupants with CO2 bubbles */}
            <div className="room-occupants">
              {[...Array(Math.min(25, occupants))].map((_, i) => (
                <div key={i} className="person-container">
                  <span className="person">👤</span>
                  {occupants > 0 && i % 5 === 0 && (
                    <span className="co2-bubble" style={{ animationDelay: `${i * 0.2}s` }}>💨</span>
                  )}
                </div>
              ))}
              {occupants > 25 && <span className="overflow">+{occupants - 25}</span>}
            </div>

            {/* Live Stats Overlay */}
            <div className="room-stats-overlay">
              <div className={`stat-box ${displayState.temperature >= 16 && displayState.temperature <= 24.5 ? 'ok' : 'warn'}`}>
                <span className="stat-label">TEMP</span>
                <span className="stat-value">{displayState.temperature.toFixed(1)}°C</span>
              </div>
              <div className={`stat-box ${displayState.humidity >= 20 && displayState.humidity <= 82 ? 'ok' : 'warn'}`}>
                <span className="stat-label">RH</span>
                <span className="stat-value">{displayState.humidity.toFixed(0)}%</span>
              </div>
              <div className={`stat-box ${displayState.co2 < 2000 ? (displayState.co2 < 1000 ? 'ok' : 'caution') : 'warn'}`}>
                <span className="stat-label">CO₂</span>
                <span className="stat-value">{Math.round(displayState.co2)}</span>
              </div>
            </div>

            {/* Temperature Bar */}
            <div className="temp-indicator">
              <div className="temp-bar" style={{
                height: `${Math.min(100, Math.max(5, ((displayState.temperature + 10) / 55) * 100))}%`
              }}></div>
            </div>

            {/* Energy Counter */}
            <div className="energy-counter">⚡ {displayState.energy.toFixed(1)} Wh</div>
          </div>

          {/* CONTROLS */}
          <div style={{ marginTop: '16px' }}>
            <h3 className="panel-title">🎛️ Controls {controlMode !== 'MANUAL' && <span className="auto-badge">AUTO</span>}</h3>
            <div className="controls-grid">
              <div className="control-group">
                <div className="control-group-title">HVAC System</div>
                <Slider label="🔥 Heating" value={heating} min={0} max={5000} unit="W" onChange={setHeating} disabled={controlMode !== 'MANUAL'} />
                <Slider label="❄️ Cooling" value={cooling} min={0} max={5000} unit="W" onChange={setCooling} disabled={controlMode !== 'MANUAL'} />
                <Slider label="💨 Airflow" value={airflow} min={0} max={2} step={0.1} unit="m³/s" onChange={setAirflow} disabled={controlMode !== 'MANUAL'} />
              </div>
              <div className="control-group">
                <div className="control-group-title">Environment</div>
                <Slider label="🌡️ Outdoor Temp" value={outdoorTemp} min={-10} max={40} unit="°C" onChange={setOutdoorTemp} />
                <Slider label="💧 Outdoor RH" value={outdoorHumidity} min={0} max={100} unit="%" onChange={setOutdoorHumidity} />
                <Slider label="👥 Occupants" value={occupants} min={0} max={40} unit="" onChange={setOccupants} />
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: GRAPHS + INSIGHTS */}
        <div className="panel">
          <h2 className="panel-title">📊 Live Data (tick #{tick})</h2>

          <div className="charts-container">
            <Chart
              title="🌡️ Temperature"
              data={history}
              dataKey="temp"
              color="#f97316"
              domain={[10, 35]}
              unit="°C"
              refLines={[{ y: 16, c: '#3b82f6' }, { y: 24.5, c: '#ef4444' }]}
            />
            <Chart
              title="💧 Humidity"
              data={history}
              dataKey="humidity"
              color="#0ea5e9"
              domain={[0, 100]}
              unit="%"
            />
            <Chart
              title="💨 CO₂ Concentration"
              data={history}
              dataKey="co2"
              color="#64748b"
              domain={[300, 2500]}
              unit="ppm"
              refLines={[{ y: 2000, c: '#ef4444' }]}
            />
            <Chart
              title="⚡ Energy Consumed"
              data={history}
              dataKey="energy"
              color="#8b5cf6"
              domain={[0, 'auto']}
              unit="Wh"
            />
          </div>

          <div style={{ marginTop: '16px' }}>
            <h3 className="panel-title">🧠 System Insights</h3>
            <div className="insights-list">
              {insights.map((ins, i) => (
                <div key={i} className={`insight-item ${ins.type}`}>{ins.text}</div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============ SLIDER COMPONENT ============
function Slider({ label, value, min, max, step = 1, unit, onChange, disabled }) {
  return (
    <div className="slider-control">
      <div className="slider-header">
        <span className="slider-label">{label}</span>
        <span className="slider-value">
          {step < 1 ? value.toFixed(1) : Math.round(value)}{unit}
        </span>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(Number(e.target.value))}
        disabled={disabled}
        className={disabled ? 'disabled' : ''}
      />
    </div>
  );
}

// ============ CHART COMPONENT ============
function Chart({ title, data, dataKey, color, domain, unit, refLines = [] }) {
  return (
    <div className="chart-wrapper">
      <div className="chart-title">
        <span>{title}</span>
        <span className="chart-value">
          {data.length > 0 ? data[data.length - 1][dataKey] : '--'} {unit}
        </span>
      </div>
      <ResponsiveContainer width="100%" height={90}>
        <LineChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: -15 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="time" hide />
          <YAxis domain={domain} tick={{ fontSize: 9, fill: '#94a3b8' }} width={40} />
          {refLines.map((ref, i) => (
            <ReferenceLine key={i} y={ref.y} stroke={ref.c} strokeDasharray="4 4" strokeWidth={1} />
          ))}
          <Line
            type="monotone"
            dataKey={dataKey}
            stroke={color}
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default App;
