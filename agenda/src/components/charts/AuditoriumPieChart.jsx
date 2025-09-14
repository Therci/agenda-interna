import React from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useData } from '@/contexts/DataContext';

const COLORS = ['#FC5923', '#FF8042', '#FFBB28', '#FFD700'];

const AuditoriumPieChart = () => {
  const { auditoriums } = useData();
  const data = auditoriums.map(aud => ({ name: aud.name, value: aud.usage }));

  console.log('AuditoriumPieChart data:', data);

  if (!data || data.length === 0) {
    return <div className="flex items-center justify-center h-full text-muted-foreground">Nenhum dado disponível</div>;
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          labelLine={false}
          outerRadius={80}
          fill="#8884d8"
          dataKey="value"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip
           contentStyle={{
            backgroundColor: 'hsl(var(--background))',
            borderColor: 'hsl(var(--border))'
          }}
        />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
};

export default AuditoriumPieChart;