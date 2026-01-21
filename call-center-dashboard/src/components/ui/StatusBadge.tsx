import type { CallStatus } from '../../types/call';

interface StatusBadgeProps {
  status: CallStatus;
  size?: 'sm' | 'md';
}

const statusConfig: Record<CallStatus, { label: string; className: string }> = {
  completed: {
    label: 'Completed',
    className: 'bg-success-light text-success-dark',
  },
  in_progress: {
    label: 'In Progress',
    className: 'bg-info-light text-info-dark',
  },
  missed: {
    label: 'Missed',
    className: 'bg-neutral-200 text-secondary-600',
  },
  escalated: {
    label: 'Escalated',
    className: 'bg-warning-light text-warning-dark',
  },
  transferred: {
    label: 'Transferred',
    className: 'bg-primary-100 text-primary-700',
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
