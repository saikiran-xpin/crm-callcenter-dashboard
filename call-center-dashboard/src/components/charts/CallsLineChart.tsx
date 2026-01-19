import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { CallsOverTime } from '../../types/call';

interface CallsLineChartProps {
  data: CallsOverTime[];
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function CallsLineChart({ data }: CallsLineChartProps) {
  const formattedData = data.map(item => ({
    ...item,
    dateLabel: formatDate(item.date),
  }));

  return (
    <div className="bg-icp-surface rounded-xl border border-icp-gray-200 p-6">
      <h3 className="text-lg font-semibold text-icp-gray-800 mb-6">
        Calls Over Time
      </h3>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={formattedData}
            margin={{ top: 5, right: 30, left: 0, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis
              dataKey="dateLabel"
              tick={{ fill: '#64748b', fontSize: 12 }}
              tickLine={{ stroke: '#cbd5e1' }}
              axisLine={{ stroke: '#cbd5e1' }}
            />
            <YAxis
              tick={{ fill: '#64748b', fontSize: 12 }}
              tickLine={{ stroke: '#cbd5e1' }}
              axisLine={{ stroke: '#cbd5e1' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
              }}
              labelStyle={{ color: '#1e293b', fontWeight: 600 }}
              itemStyle={{ color: '#0f4c5c' }}
            />
            <Line
              type="monotone"
              dataKey="calls"
              stroke="#0f4c5c"
              strokeWidth={2}
              dot={{ fill: '#0f4c5c', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, fill: '#0f4c5c' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
