import React from 'react';
import { Wind, Sun, Droplets, Users, Flame, Snowflake } from 'lucide-react';

const ControlGroup = ({ title, children }) => (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">{title}</h3>
        <div className="space-y-4">
            {children}
        </div>
    </div>
);

const Slider = ({ label, value, min, max, unit, onChange, icon: Icon, color = "sky" }) => (
    <div className="space-y-1">
        <div className="flex justify-between text-sm text-slate-600">
            <div className="flex items-center gap-2">
                {Icon && <Icon size={14} className={`text-${color}-500`} />}
                <span>{label}</span>
            </div>
            <span className="font-mono font-medium">{value} {unit}</span>
        </div>
        <input
            type="range"
            min={min}
            max={max}
            step={(max - min) / 100}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            className={`w-full h-2 rounded-lg appearance-none cursor-pointer bg-slate-200 accent-${color}-500`}
        />
    </div>
);

const ControlPanel = ({ inputs, setInputs, controlMode }) => {
    const handleChange = (key, value) => {
        setInputs(prev => ({ ...prev, [key]: value }));
    };

    const isAuto = controlMode !== 'MANUAL';

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-4">
            {/* HVAC Controls */}
            <ControlGroup title="HVAC System">
                <Slider
                    label="Airflow"
                    value={inputs.airflow}
                    min={0} max={2.0} unit="m³/s"
                    onChange={v => handleChange('airflow', v)}
                    icon={Wind}
                // Disabled if auto? Or just show it moving?
                // If auto, maybe read-only or visualize only.
                // For now, let user override or see it (if we passed back the active inputs)
                />
                <Slider
                    label="Heating Power"
                    value={inputs.hvacHeating}
                    min={0} max={5000} unit="W"
                    color="orange"
                    onChange={v => handleChange('hvacHeating', v)}
                    icon={Flame}
                />
                <Slider
                    label="Cooling Power"
                    value={inputs.hvacCooling}
                    min={0} max={5000} unit="W"
                    color="blue"
                    onChange={v => handleChange('hvacCooling', v)}
                    icon={Snowflake}
                />
            </ControlGroup>

            {/* Environment */}
            <ControlGroup title="Environment">
                <Slider
                    label="Occupants"
                    value={inputs.occupantCount}
                    min={0} max={40} unit="ppl"
                    color="indigo"
                    onChange={v => handleChange('occupantCount', v)}
                    icon={Users}
                />
                <Slider
                    label="Outdoor Temp"
                    value={inputs.outdoorTemp}
                    min={-10} max={40} unit="°C"
                    color="red"
                    onChange={v => handleChange('outdoorTemp', v)}
                    icon={Sun}
                />
                <Slider
                    label="Outdoor Humidity"
                    value={inputs.outdoorHumidity}
                    min={0} max={100} unit="%"
                    color="cyan"
                    onChange={v => handleChange('outdoorHumidity', v)}
                    icon={Droplets}
                />
            </ControlGroup>
        </div>
    );
};

export default ControlPanel;
