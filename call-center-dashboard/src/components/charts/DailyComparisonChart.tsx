import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import type { DailyComparison } from '../../types/call';

interface DailyComparisonChartProps {
  data: DailyComparison[];
}

export function DailyComparisonChart({ data }: DailyComparisonChartProps) {
  return (
    <div className="bg-white rounded-xl border border-neutral-200/60 shadow-soft p-6">
      <h3 className="text-lg font-semibold text-secondary-800 mb-6">
        Today vs Yesterday
      </h3>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 5, right: 30, left: 0, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
            <XAxis
              dataKey="label"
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
            />
            <Legend
              verticalAlign="top"
              height={36}
              formatter={(value) => (
                <span style={{ color: '#475569', fontSize: '14px' }}>{value}</span>
              )}
            />
            <Bar
              dataKey="today"
              name="Today"
              fill="#DAA520"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="yesterday"
              name="Yesterday"
              fill="#94a3b8"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
