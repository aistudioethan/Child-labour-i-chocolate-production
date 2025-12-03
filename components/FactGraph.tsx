import React from 'react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { TrendPoint, Fact } from '../types';

interface FactGraphProps {
  facts: Fact[];
  trends: TrendPoint[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-4 shadow-xl rounded-lg border border-stone-100 text-stone-800">
        <p className="font-bold mb-1">{label}</p>
        <p className="text-amber-700 font-medium">
          {payload[0].value} Million Children
        </p>
      </div>
    );
  }
  return null;
};

const FactGraph: React.FC<FactGraphProps> = ({ facts, trends }) => {
  return (
    <div className="w-full space-y-12">
      {/* Astounding Facts Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {facts.map((fact, index) => (
          <div 
            key={index} 
            className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow duration-300 border-l-4 border-amber-600"
          >
            <h3 className="text-xl font-bold text-amber-900 mb-3">{fact.title}</h3>
            <p className="text-stone-600 leading-relaxed">{fact.description}</p>
          </div>
        ))}
      </div>

      {/* The Graph */}
      <div className="bg-white rounded-3xl p-6 md:p-10 shadow-lg shadow-stone-200/50">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-stone-800">The Human Cost Over Time</h2>
          <p className="text-stone-500 mt-2">Estimated number of children in cocoa labor (West Africa)</p>
        </div>
        
        <div className="h-[300px] md:h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={trends}
              margin={{
                top: 10,
                right: 30,
                left: 0,
                bottom: 0,
              }}
            >
              <defs>
                <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#d97706" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#d97706" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f5f5f4" />
              <XAxis 
                dataKey="year" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#78716c' }}
                dy={10}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#78716c' }}
                domain={['dataMin - 0.5', 'dataMax + 0.5']}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#d6d3d1', strokeWidth: 1 }} />
              <Area 
                type="monotone" 
                dataKey="count" 
                stroke="#d97706" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorCount)" 
                animationDuration={2000}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default FactGraph;
