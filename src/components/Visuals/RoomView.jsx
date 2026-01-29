import React from 'react';
import { motion } from 'framer-motion';

const RoomView = ({ simState, inputs }) => {
    // Map temperature to color
    const getTempColor = (temp) => {
        // Comfort: 16-24.5 (Greenish)
        // Cold: <16 (Blue)
        // Hot: >24.5 (Red)

        // Simple interpolation for demo
        if (temp < 16) return `rgba(56, 189, 248, ${Math.min(0.8, (20 - temp) / 20)})`; // Blue
        if (temp > 24) return `rgba(251, 146, 60, ${Math.min(0.8, (temp - 20) / 20)})`; // Orange
        return 'rgba(34, 197, 94, 0.1)'; // Green tint
    };

    const roomColor = getTempColor(simState.temperature);

    return (
        <div className="relative w-full h-[500px] bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            {/* Room Container */}
            <motion.div
                className="absolute inset-0 z-0 transition-colors duration-1000"
                style={{ backgroundColor: roomColor }}
            />

            {/* Grid Pattern */}
            <div className="absolute inset-0 opacity-10"
                style={{ backgroundImage: 'radial-gradient(#94a3b8 1px, transparent 1px)', backgroundSize: '20px 20px' }}
            />

            {/* Info Overlay (HUD) */}
            <div className="absolute top-4 left-4 grid grid-cols-3 gap-4 z-20">
                <div className="bg-white/90 backdrop-blur px-4 py-2 rounded-lg shadow-sm">
                    <div className="text-xs text-slate-500 uppercase">Temperature</div>
                    <div className="text-2xl font-bold text-slate-800">{simState.temperature.toFixed(1)}°C</div>
                </div>
                <div className="bg-white/90 backdrop-blur px-4 py-2 rounded-lg shadow-sm">
                    <div className="text-xs text-slate-500 uppercase">Humidity</div>
                    <div className="text-2xl font-bold text-slate-800">{simState.humidity.toFixed(1)}%</div>
                </div>
                <div className="bg-white/90 backdrop-blur px-4 py-2 rounded-lg shadow-sm">
                    <div className="text-xs text-slate-500 uppercase">CO₂</div>
                    <div className={`text-2xl font-bold ${simState.co2 > 1000 ? 'text-orange-500' : 'text-slate-800'}`}>
                        {Math.round(simState.co2)} ppm
                    </div>
                </div>
            </div>

            {/* HVAC Vents (Top) */}
            <div className="absolute top-0 left-1/4 right-1/4 h-8 bg-slate-100 rounded-b-lg border-b border-x border-slate-300 flex justify-around items-end pb-1 z-10">
                <div className="w-full text-center text-[10px] text-slate-400 font-mono">HVAC OUTLET</div>
            </div>

            {/* Airflow Animation */}
            {inputs.airflow > 0 && (
                <motion.div
                    className="absolute top-8 left-0 right-0 h-full pointer-events-none z-0"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: inputs.airflow * 0.5 }}
                >
                    {Array.from({ length: 10 }).map((_, i) => (
                        <motion.div
                            key={i}
                            className="absolute top-0 w-1 rounded-full bg-blue-400"
                            style={{
                                left: `${10 + Math.random() * 80}%`,
                                height: '20px',
                            }}
                            animate={{
                                y: [0, 500],
                                opacity: [1, 0]
                            }}
                            transition={{
                                repeat: Infinity,
                                duration: 2 / inputs.airflow, // faster if more airflow
                                delay: i * 0.2,
                                ease: "linear"
                            }}
                        />
                    ))}
                </motion.div>
            )}

            {/* Occupants */}
            <div className="absolute bottom-10 left-10 right-10 flex flex-wrap gap-4 justify-center items-end px-10">
                {Array.from({ length: Math.min(40, inputs.occupantCount) }).map((_, i) => (
                    <motion.div
                        key={i}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center text-slate-400 border border-slate-300"
                        title="Occupant"
                    >
                        <span className="text-[10px]">👤</span>
                    </motion.div>
                ))}
            </div>

            {/* Warning Overlays */}
            {simState.co2 > 2000 && (
                <div className="absolute inset-0 pointer-events-none border-4 border-red-500/30 w-full h-full animate-pulse z-30" />
            )}

        </div>
    );
};

export default RoomView;
