import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useData } from '@/contexts/DataContext';

const EventsBarChart = () => {
  const { stats } = useData();

  // Mock data for demonstration - in a real app, this would come from the API
  const data = [
    { name: 'Jan', Eventos: 5 },
    { name: 'Fev', Eventos: 8 },
    { name: 'Mar', Eventos: 12 },
    { name: 'Abr', Eventos: 15 },
    { name: 'Mai', Eventos: 10 },
    { name: 'Jun', Eventos: 18 }
  ];

  console.log('EventsBarChart data:', data);

  if (!data || data.length === 0) {
    return <div className="flex items-center justify-center h-full text-muted-foreground">Nenhum dado disponível</div>;
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={data}
        margin={{
          top: 5,
          right: 30,
          left: 20,
          bottom: 5,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip
          contentStyle={{
            backgroundColor: 'hsl(var(--background))',
            borderColor: 'hsl(var(--border))'
          }}
        />
        <Legend />
        <Bar dataKey="Eventos" fill="hsl(var(--primary))" />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default EventsBarChart;