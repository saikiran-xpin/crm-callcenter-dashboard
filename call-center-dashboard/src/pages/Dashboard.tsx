import { useMemo } from 'react';
import { KPICard } from '../components/ui/KPICard';
import { CallsLineChart } from '../components/charts/CallsLineChart';
import { StatusPieChart } from '../components/charts/StatusPieChart';
import { DailyComparisonChart } from '../components/charts/DailyComparisonChart';
import {
  getDashboardMetrics,
  getCallsOverTime,
  getCallStatusDistribution,
  getDailyComparison,
} from '../services/mockData';

export function Dashboard() {
  const metrics = useMemo(() => getDashboardMetrics(), []);
  const callsOverTime = useMemo(() => getCallsOverTime(), []);
  const statusDistribution = useMemo(() => getCallStatusDistribution(), []);
  const dailyComparison = useMemo(() => getDailyComparison(), []);

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <KPICard
          title="Calls Today"
          value={metrics.callsToday}
          trend={{ value: 9.5, isPositive: false }}
          icon={
            <svg className="w-6 h-6 text-icp-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
          }
        />
        <KPICard
          title="Calls This Month"
          value={metrics.callsThisMonth}
          trend={{ value: 12.3, isPositive: true }}
          icon={
            <svg className="w-6 h-6 text-icp-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          }
        />
        <KPICard
          title="Total Calls"
          value={metrics.totalCalls}
          subtitle="All time"
          icon={
            <svg className="w-6 h-6 text-icp-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          }
        />
        <KPICard
          title="Concurrent Calls"
          value={metrics.concurrentCalls}
          subtitle="Live now"
          variant="highlight"
          icon={
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          }
        />
        <KPICard
          title="Escalated Calls"
          value={metrics.escalatedCalls}
          subtitle="Requires attention"
          variant="warning"
          icon={
            <svg className="w-6 h-6 text-icp-warning" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          }
        />
        <KPICard
          title="Tickets Created"
          value={metrics.ticketsCreated}
          subtitle="This month"
          icon={
            <svg className="w-6 h-6 text-icp-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
            </svg>
          }
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CallsLineChart data={callsOverTime} />
        <StatusPieChart data={statusDistribution} />
      </div>

      {/* Daily Comparison */}
      <div className="grid grid-cols-1">
        <DailyComparisonChart data={dailyComparison} />
      </div>
    </div>
  );
}
