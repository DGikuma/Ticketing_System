import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';

export default function AgentLoadChart({ data }: { data: { agent: string; tickets: number }[] }) {
  if (!data || data.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Agent Load</h3>
        <div className="flex items-center justify-center h-[250px] text-gray-500 dark:text-gray-400">
          No agent data available
        </div>
      </div>
    );
  }

  // Limit to top 10 agents for better visualization
  const displayData = data.slice(0, 10);

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg shadow">
      <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4 text-gray-900 dark:text-white">Agent Load</h3>
      <ResponsiveContainer width="100%" height={200} className="sm:h-[250px]">
        <BarChart 
          data={displayData}
          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis 
            dataKey="agent" 
            angle={-45}
            textAnchor="end"
            height={60}
            tick={{ fontSize: 10 }}
            interval={0}
          />
          <YAxis 
            tick={{ fontSize: 12 }}
            label={{ value: 'Tickets', angle: -90, position: 'insideLeft' }}
          />
          <Tooltip 
            formatter={(value: number) => [value, 'Tickets']}
            contentStyle={{
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
            }}
          />
          <Bar 
            dataKey="tickets" 
            fill="#8884d8"
            radius={[8, 8, 0, 0]}
            name="Tickets"
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
