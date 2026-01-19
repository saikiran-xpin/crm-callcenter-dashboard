import { useMemo, useState } from 'react';
import { DataTable } from '../components/ui/DataTable';
import { getCalls, mockCalls } from '../services/mockData';
import type { CallStatus } from '../types/call';

const STATUS_OPTIONS: { value: CallStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All Statuses' },
  { value: 'completed', label: 'Completed' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'missed', label: 'Missed' },
  { value: 'escalated', label: 'Escalated' },
  { value: 'transferred', label: 'Transferred' },
];

export function CallsList() {
  const [statusFilter, setStatusFilter] = useState<CallStatus | 'all'>('all');
  const [escalatedFilter, setEscalatedFilter] = useState<boolean | 'all'>('all');

  const filteredCalls = useMemo(() => {
    let calls = [...mockCalls];

    if (statusFilter !== 'all') {
      calls = getCalls({ status: statusFilter });
    }

    if (escalatedFilter !== 'all') {
      calls = calls.filter(call => call.escalated === escalatedFilter);
    }

    return calls;
  }, [statusFilter, escalatedFilter]);

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-icp-surface rounded-xl border border-icp-gray-200 p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <label htmlFor="status-filter" className="text-sm font-medium text-icp-gray-600">
              Status:
            </label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as CallStatus | 'all')}
              className="px-3 py-2 bg-icp-gray-50 border border-icp-gray-200 rounded-lg text-sm text-icp-gray-700 focus:outline-none focus:ring-2 focus:ring-icp-primary/20 focus:border-icp-primary"
            >
              {STATUS_OPTIONS.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="escalated-filter" className="text-sm font-medium text-icp-gray-600">
              Escalated:
            </label>
            <select
              id="escalated-filter"
              value={String(escalatedFilter)}
              onChange={(e) => {
                const val = e.target.value;
                setEscalatedFilter(val === 'all' ? 'all' : val === 'true');
              }}
              className="px-3 py-2 bg-icp-gray-50 border border-icp-gray-200 rounded-lg text-sm text-icp-gray-700 focus:outline-none focus:ring-2 focus:ring-icp-primary/20 focus:border-icp-primary"
            >
              <option value="all">All</option>
              <option value="true">Yes</option>
              <option value="false">No</option>
            </select>
          </div>

          <div className="ml-auto text-sm text-icp-gray-500">
            Showing {filteredCalls.length} calls
          </div>
        </div>
      </div>

      {/* Table */}
      <DataTable calls={filteredCalls} />
    </div>
  );
}
