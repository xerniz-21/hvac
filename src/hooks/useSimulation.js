import { useState, useEffect, useRef, useCallback } from 'react';
import { PhysicsModel } from '../simulation/PhysicsModel';
import { ControlSystem } from '../simulation/ControlSystem';
import { CONSTANTS } from '../simulation/Constants';

const TICK_RATE_MS = 16; // ~60 FPS
const SIMULATION_SPEED_MULTIPLIER = 5; // 1 real second = 5 simulation seconds

export function useSimulation() {
    // Simulation State
    const [simState, setSimState] = useState({
        temperature: CONSTANTS.DEFAULT_TEMP,
        humidity: CONSTANTS.DEFAULT_HUMIDITY,
        co2: CONSTANTS.DEFAULT_CO2,
        time: 0, // Seconds elapsed
    });

    // Inputs / Controls (The "Knobs")
    const [inputs, setInputs] = useState({
        hvacHeating: 0, // W
        hvacCooling: 0, // W
        airflow: 0.5, // m3/s
        humidification: 0,
        dehumidification: 0,
        occupantCount: 20, // avg class
        outdoorTemp: CONSTANTS.OUTDOOR_TEMP,
        outdoorHumidity: CONSTANTS.OUTDOOR_HUMIDITY,
        outdoorCO2: CONSTANTS.OUTDOOR_CO2,
    });

    // System Settings
    const [controlMode, setControlMode] = useState('MANUAL'); // MANUAL, PID, RULE_BASED, SMART
    const [isRunning, setIsRunning] = useState(true);

    // History for Graphs (Keep last N points)
    const historyRef = useRef([]);
    const [history, setHistory] = useState([]); // Debounced update for UI

    // Refs for loop
    const stateRef = useRef(simState);
    const inputsRef = useRef(inputs);
    const lastTickRef = useRef(Date.now());

    // Update refs when state changes from UI
    useEffect(() => { inputsRef.current = inputs; }, [inputs]);
    useEffect(() => {
        // Only update ref if it splits from internal loop, usually loop updates ref.
        // This is mainly for initial setup or resets.
    }, [simState]);

    const tick = useCallback(() => {
        if (!isRunning) return;

        const now = Date.now();
        const realDt = (now - lastTickRef.current) / 1000;
        lastTickRef.current = now;

        // Simulation dt
        const dt = realDt * SIMULATION_SPEED_MULTIPLIER;

        // 1. Calculate Control Actions
        let activeInputs = inputsRef.current;
        if (controlMode !== 'MANUAL') {
            const autoControls = ControlSystem.getControlAction(
                controlMode,
                stateRef.current,
                { temperature: 21, co2: 600 }, // Targets 
                inputsRef.current
            );
            // Merge auto controls with environmental inputs (which user still controls)
            activeInputs = { ...inputsRef.current, ...autoControls };
            // Optional: Update UI sliders to match auto choice? 
            // Maybe not every frame, acts as "ghost" sliders or just visual feedback.
        }

        // 2. Step Physics
        const nextTemp = PhysicsModel.nextTemperature(stateRef.current.temperature, activeInputs, dt);
        const nextHum = PhysicsModel.nextHumidity(stateRef.current.humidity, activeInputs, dt);
        const nextCO2 = PhysicsModel.nextCO2(stateRef.current.co2, activeInputs, dt);

        const nextState = {
            temperature: nextTemp,
            humidity: nextHum,
            co2: nextCO2,
            time: stateRef.current.time + dt,
            lastInputs: activeInputs // Store what was actually applied
        };

        stateRef.current = nextState;

        // 3. Update History (throttle)
        if (Math.floor(nextState.time) > Math.floor(simState.time || 0)) {
            // approx once per sim second
            historyRef.current.push({ ...nextState, timestamp: nextState.time });
            if (historyRef.current.length > 100) historyRef.current.shift();
        }

        // 4. Update React State (throttle to 30fps or less for performance)
        // Actually using RAF 60fps might be too much for React state updates if heavy.
        // For now, let's update every tick, optimize if slow.
        setSimState(nextState);

        // throttle graph updates
        if (historyRef.current.length % 5 === 0) { // update graph every 5 sim seconds pushed
            setHistory([...historyRef.current]);
        }

    }, [isRunning, controlMode]); // inputs are in ref

    // Animation Loop
    useEffect(() => {
        let animationFrameId;

        const loop = () => {
            tick();
            animationFrameId = requestAnimationFrame(loop);
        };

        lastTickRef.current = Date.now();
        loop();

        return () => cancelAnimationFrame(animationFrameId);
    }, [tick]);

    return {
        simState,
        history,
        inputs,
        setInputs,
        controlMode,
        setControlMode,
        isRunning,
        setIsRunning
    };
}
