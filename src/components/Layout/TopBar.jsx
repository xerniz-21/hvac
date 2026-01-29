import React from 'react';
import { Thermometer, Play, Pause, RefreshCw } from 'lucide-react';
import styles from './TopBar.module.css';

const TopBar = ({ simState, isRunning, setIsRunning, resetSim, controlMode, setControlMode }) => {
    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className={styles.container}>
            <div className={styles.title}>
                <Thermometer />
                <span>ThermoCraft</span>
            </div>

            <div className={styles.controls}>
                {/* Simulation Clock */}
                <div className="font-mono text-lg font-bold bg-slate-100 px-3 py-1 rounded">
                    {formatTime(simState.time)}
                </div>

                {/* Play/Pause */}
                <button
                    onClick={() => setIsRunning(!isRunning)}
                    className="p-2 rounded-full hover:bg-slate-100 transition-colors"
                >
                    {isRunning ? <Pause size={20} /> : <Play size={20} />}
                </button>

                <button
                    onClick={resetSim}
                    className="p-2 rounded-full hover:bg-slate-100 transition-colors"
                >
                    <RefreshCw size={20} />
                </button>

                {/* Mode Switcher */}
                <div className="flex bg-slate-100 p-1 rounded-lg">
                    {['MANUAL', 'RULE_BASED', 'PID', 'SMART'].map((mode) => (
                        <button
                            key={mode}
                            onClick={() => setControlMode(mode)}
                            className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${controlMode === mode
                                    ? 'bg-white shadow-sm text-sky-600'
                                    : 'text-slate-500 hover:text-slate-700'
                                }`}
                        >
                            {mode.replace('_', ' ')}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default TopBar;
