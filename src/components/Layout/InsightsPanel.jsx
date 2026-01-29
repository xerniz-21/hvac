import React, { useMemo } from 'react';
import LiveChart from '../Charts/LiveChart';
import { CONSTANTS } from '../../simulation/Constants';
import { motion, AnimatePresence } from 'framer-motion';

const InsightsPanel = ({ history, simState, inputs }) => {

    // Generate dynamic insights
    const insights = useMemo(() => {
        const list = [];
        if (simState.co2 > 1000) {
            list.push({ type: 'warning', text: "High CO2 levels detected. Ventilation should be increased." });
        }
        if (simState.temperature > CONSTANTS.TEMP_MAX) {
            list.push({ type: 'warning', text: "Temperature exceeds comfort range. Cooling needed." });
        } else if (simState.temperature < CONSTANTS.TEMP_MIN) {
            list.push({ type: 'warning', text: "Room is too cold. Heating needed." });
        }

        // Explanation of current action
        if (inputs.airflow > 1.0) {
            list.push({ type: 'info', text: "High airflow active to rapidly ventilate room." });
        }
        if (inputs.hvacHeating > 1000) {
            list.push({ type: 'info', text: "Heating active to raise temperature." });
        }

        if (list.length === 0) {
            list.push({ type: 'success', text: "All parameters within optimal comfort range." });
        }

        return list;
    }, [simState, inputs]);

    return (
        <div className="h-full flex flex-col gap-4 overflow-y-auto">
            {/* Live Data Charts */}
            <div className="space-y-4">
                <LiveChart
                    data={history}
                    dataKey="temperature"
                    color="#f97316"
                    title="Temperature"
                    unit="°C"
                    min={10} max={35}
                    optimalRange={[CONSTANTS.TEMP_MIN, CONSTANTS.TEMP_MAX]}
                />
                <LiveChart
                    data={history}
                    dataKey="humidity"
                    color="#06b6d4"
                    title="Humidity"
                    unit="%"
                    min={0} max={100}
                    optimalRange={[CONSTANTS.HUMIDITY_MIN, CONSTANTS.HUMIDITY_MAX]}
                />
                <LiveChart
                    data={history}
                    dataKey="co2"
                    color="#64748b"
                    title="CO2 Concentration"
                    unit="ppm"
                    min={0} max={2500}
                    optimalRange={[0, CONSTANTS.CO2_MAX]}
                />
            </div>

            {/* Insights Section */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex-1">
                <h3 className="text-sm font-semibold text-slate-800 mb-3 flex items-center gap-2">
                    <span>🧠 System Insights</span>
                </h3>
                <div className="space-y-2">
                    <AnimatePresence>
                        {insights.map((insight, i) => (
                            <motion.div
                                key={i + insight.text}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0 }}
                                className={`text-xs p-2 rounded-lg border-l-4 ${insight.type === 'warning' ? 'bg-orange-50 border-orange-400 text-orange-800' :
                                        insight.type === 'success' ? 'bg-green-50 border-green-400 text-green-800' :
                                            'bg-blue-50 border-blue-400 text-blue-800'
                                    }`}
                            >
                                {insight.text}
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

export default InsightsPanel;
