import { useLocation } from 'react-router-dom';

const pageTitle: Record<string, string> = {
  '/': 'Dashboard',
  '/calls': 'Calls',
};

export function Header() {
  const location = useLocation();
  const currentTitle = location.pathname.startsWith('/calls/')
    ? 'Call Details'
    : pageTitle[location.pathname] || 'Dashboard';

  return (
    <header className="h-16 bg-icp-surface border-b border-icp-gray-200 flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        <h1 className="text-xl font-semibold text-icp-gray-800">
          {currentTitle}
        </h1>
      </div>

      <div className="flex items-center gap-4">
        <div className="text-sm text-icp-gray-500">
          {new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </div>
        <div className="w-px h-6 bg-icp-gray-200" />
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-icp-success animate-pulse" />
          <span className="text-sm text-icp-gray-600">System Active</span>
        </div>
      </div>
    </header>
  );
}
