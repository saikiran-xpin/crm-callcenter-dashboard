import { useNavigate } from 'react-router-dom';
import { StatusBadge } from './StatusBadge';
import type { Call } from '../../types/call';

interface DataTableProps {
  calls: Call[];
}

function formatDuration(seconds: number): string {
  if (seconds === 0) return '-';
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function formatTime(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function DataTable({ calls }: DataTableProps) {
  const navigate = useNavigate();

  return (
    <div className="bg-white rounded-xl border border-neutral-200/60 shadow-soft overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-neutral-200 bg-neutral-50">
              <th className="px-6 py-4 text-left text-xs font-semibold text-secondary-600 uppercase tracking-wider">
                Call ID
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-secondary-600 uppercase tracking-wider">
                Time
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-secondary-600 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-secondary-600 uppercase tracking-wider">
                Duration
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-secondary-600 uppercase tracking-wider">
                Agent ID
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-secondary-600 uppercase tracking-wider">
                Escalated
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {calls.map((call) => (
              <tr
                key={call.callId}
                onClick={() => navigate(`/calls/${call.callId}`)}
                className="hover:bg-primary-50/50 cursor-pointer transition-colors"
              >
                <td className="px-6 py-4">
                  <span className="text-sm font-medium text-primary-600">
                    {call.callId}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className="text-sm text-secondary-600">
                    {formatTime(call.time)}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <StatusBadge status={call.status} size="sm" />
                </td>
                <td className="px-6 py-4">
                  <span className="text-sm text-secondary-600 font-mono">
                    {formatDuration(call.callDuration)}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className="text-sm text-secondary-600">
                    {call.agentId}
                  </span>
                </td>
                <td className="px-6 py-4">
                  {call.escalated ? (
                    <span className="inline-flex items-center gap-1 text-sm text-warning">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      Yes
                    </span>
                  ) : (
                    <span className="text-sm text-secondary-400">No</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {calls.length === 0 && (
        <div className="px-6 py-12 text-center">
          <p className="text-secondary-500">No calls found</p>
        </div>
      )}
    </div>
  );
}
