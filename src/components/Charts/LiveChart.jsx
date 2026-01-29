import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceArea } from 'recharts';

const LiveChart = ({ data, dataKey, color, title, unit, min, max, optimalRange }) => {
    return (
        <div className="w-full h-48 bg-white rounded-lg p-2 flex flex-col">
            <div className="flex justify-between items-center mb-2 px-2">
                <span className="text-xs font-semibold text-slate-500 uppercase">{title}</span>
                <span className="text-xs font-mono text-slate-400">{unit}</span>
            </div>
            <div className="flex-1 min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis
                            dataKey="timestamp"
                            hide={true}
                            type="number"
                            domain={['dataMin', 'dataMax']}
                        />
                        <YAxis
                            domain={[min, max]}
                            tick={{ fontSize: 10, fill: '#94a3b8' }}
                            width={30}
                            tickFormatter={(val) => val.toFixed(0)}
                        />
                        <Tooltip
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            itemStyle={{ fontSize: '12px', fontWeight: 'bold', color: color }}
                            labelStyle={{ display: 'none' }}
                            formatter={(val) => [val.toFixed(1) + unit, title]}
                        />
                        {optimalRange && (
                            <ReferenceArea y1={optimalRange[0]} y2={optimalRange[1]} fill={color} fillOpacity={0.1} />
                        )}
                        <Line
                            type="monotone"
                            dataKey={dataKey}
                            stroke={color}
                            strokeWidth={2}
                            dot={false}
                            isAnimationActive={false} // Performance optimization for realtime
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default LiveChart;
