interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: 'default' | 'highlight' | 'warning';
}

export function KPICard({ title, value, subtitle, icon, trend, variant = 'default' }: KPICardProps) {
  const variantStyles = {
    default: 'bg-icp-surface border-icp-gray-200',
    highlight: 'bg-icp-primary text-white border-icp-primary',
    warning: 'bg-icp-warning-light border-icp-warning/30',
  };

  const textStyles = {
    default: {
      title: 'text-icp-gray-500',
      value: 'text-icp-gray-900',
      subtitle: 'text-icp-gray-400',
    },
    highlight: {
      title: 'text-white/70',
      value: 'text-white',
      subtitle: 'text-white/60',
    },
    warning: {
      title: 'text-icp-warning',
      value: 'text-icp-gray-900',
      subtitle: 'text-icp-gray-500',
    },
  };

  return (
    <div className={`rounded-xl border p-6 ${variantStyles[variant]}`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className={`text-sm font-medium ${textStyles[variant].title}`}>
            {title}
          </p>
          <p className={`text-3xl font-bold mt-2 ${textStyles[variant].value}`}>
            {typeof value === 'number' ? value.toLocaleString() : value}
          </p>
          {subtitle && (
            <p className={`text-sm mt-1 ${textStyles[variant].subtitle}`}>
              {subtitle}
            </p>
          )}
          {trend && (
            <div className={`flex items-center gap-1 mt-2 text-sm ${
              trend.isPositive ? 'text-icp-success' : 'text-icp-error'
            }`}>
              <svg
                className={`w-4 h-4 ${!trend.isPositive ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
              </svg>
              <span>{Math.abs(trend.value)}% from yesterday</span>
            </div>
          )}
        </div>
        {icon && (
          <div className={`p-3 rounded-lg ${
            variant === 'highlight' ? 'bg-white/10' : 'bg-icp-gray-100'
          }`}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}
