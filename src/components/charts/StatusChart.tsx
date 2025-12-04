import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const COLORS = {
  'Open': '#10b981',      // Green
  'In Progress': '#f59e0b', // Amber/Yellow
  'Closed': '#6b7280',     // Gray/Slate
};

export default function StatusChart({ data }: { data: Record<string, number> }) {
  // Ensure we always have all three statuses, even if count is 0
  const allStatuses = ['Open', 'In Progress', 'Closed'];
  const formatted = allStatuses.map((name) => ({
    name,
    value: data[name] || 0,
  }));

  // Filter out only if ALL values are 0
  const hasData = formatted.some((entry) => entry.value > 0);

  if (!hasData) {
    return (
      <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Tickets by Status</h3>
        <div className="flex items-center justify-center h-[250px] text-gray-500 dark:text-gray-400">
          No ticket data available
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg shadow">
      <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4 text-gray-900 dark:text-white">Tickets by Status</h3>
      <ResponsiveContainer width="100%" height={200} className="sm:h-[250px]">
        <PieChart>
          <Pie 
            data={formatted.filter((entry) => entry.value > 0)} 
            dataKey="value" 
            nameKey="name" 
            cx="50%" 
            cy="50%" 
            outerRadius={80}
            label={({ name, percent, value }) => 
              value > 0 ? `${name}: ${(percent * 100).toFixed(0)}%` : ''
            }
          >
            {formatted
              .filter((entry) => entry.value > 0)
              .map((entry) => (
                <Cell 
                  key={`cell-${entry.name}`} 
                  fill={COLORS[entry.name as keyof typeof COLORS] || '#8884d8'} 
                />
              ))}
          </Pie>
          <Tooltip 
            formatter={(value: number) => [value, 'Tickets']}
            contentStyle={{
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
            }}
          />
          <Legend 
            wrapperStyle={{ fontSize: '12px' }}
            formatter={(value) => {
              const count = data[value] || 0;
              return `${value}: ${count}`;
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}