import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts';
import type { CallStatusDistribution } from '../../types/call';

interface StatusPieChartProps {
  data: CallStatusDistribution[];
}

const COLORS: Record<string, string> = {
  completed: '#059669',
  in_progress: '#0284c7',
  missed: '#64748b',
  escalated: '#d97706',
  transferred: '#6366f1',
};

const STATUS_LABELS: Record<string, string> = {
  completed: 'Completed',
  in_progress: 'In Progress',
  missed: 'Missed',
  escalated: 'Escalated',
  transferred: 'Transferred',
};

export function StatusPieChart({ data }: StatusPieChartProps) {
  const chartData = data.map(item => ({
    name: STATUS_LABELS[item.status],
    value: item.count,
    percentage: item.percentage,
    status: item.status,
  }));

  return (
    <div className="bg-icp-surface rounded-xl border border-icp-gray-200 p-6">
      <h3 className="text-lg font-semibold text-icp-gray-800 mb-6">
        Call Status Distribution
      </h3>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={2}
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[entry.status]}
                  stroke="#ffffff"
                  strokeWidth={2}
                />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
              }}
              formatter={(value, name) => [
                `${value} calls`,
                name,
              ]}
            />
            <Legend
              verticalAlign="bottom"
              height={36}
              formatter={(value) => (
                <span style={{ color: '#475569', fontSize: '14px' }}>{value}</span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
