import type { CallStatus } from '../../types/call';

interface StatusBadgeProps {
  status: CallStatus;
  size?: 'sm' | 'md';
}

const statusConfig: Record<CallStatus, { label: string; className: string }> = {
  completed: {
    label: 'Completed',
    className: 'bg-icp-success-light text-icp-success',
  },
  in_progress: {
    label: 'In Progress',
    className: 'bg-icp-info-light text-icp-info',
  },
  missed: {
    label: 'Missed',
    className: 'bg-icp-gray-200 text-icp-gray-600',
  },
  escalated: {
    label: 'Escalated',
    className: 'bg-icp-warning-light text-icp-warning',
  },
  transferred: {
    label: 'Transferred',
    className: 'bg-icp-info-light text-icp-info',
  },
};

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const config = statusConfig[status];
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm';

  return (
    <span className={`inline-flex items-center rounded-full font-medium ${config.className} ${sizeClasses}`}>
      {config.label}
    </span>
  );
}
