import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface CallsOverTimeData {
  date: string;
  calls: number;
}

interface CallsLineChartProps {
  data: CallsOverTimeData[];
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
    <div className="bg-white rounded-xl border border-neutral-200/60 shadow-soft p-6">
      <h3 className="text-lg font-semibold text-secondary-800 mb-6">
        Calls Over Time
      </h3>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={formattedData}
            margin={{ top: 5, right: 30, left: 0, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
            <XAxis
              dataKey="dateLabel"
              tick={{ fill: '#64748b', fontSize: 12 }}
              tickLine={{ stroke: '#d4d4d4' }}
              axisLine={{ stroke: '#d4d4d4' }}
            />
            <YAxis
              tick={{ fill: '#64748b', fontSize: 12 }}
              tickLine={{ stroke: '#d4d4d4' }}
              axisLine={{ stroke: '#d4d4d4' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#ffffff',
                border: '1px solid #e5e5e5',
                borderRadius: '8px',
                boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08)',
              }}
              labelStyle={{ color: '#1e293b', fontWeight: 600 }}
              itemStyle={{ color: '#DAA520' }}
            />
            <Line
              type="monotone"
              dataKey="calls"
              stroke="#DAA520"
              strokeWidth={2}
              dot={{ fill: '#DAA520', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, fill: '#C89519' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
