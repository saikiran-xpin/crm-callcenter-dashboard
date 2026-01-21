import { useState, useEffect, useCallback } from 'react';
import { DataTable } from '../components/ui/DataTable';
import { fetchCalls } from '../services/api';
import { transformCallRecord } from '../services/transforms';
import type { Call } from '../types/call';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Statuses' },
  { value: 'completed', label: 'Completed' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'missed', label: 'Missed' },
  { value: 'escalated', label: 'Escalated' },
  { value: 'transferred', label: 'Transferred' },
];

export function CallsList() {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [escalatedFilter, setEscalatedFilter] = useState<boolean | 'all'>('all');
  const [calls, setCalls] = useState<Call[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<{
    currentPage: number;
    totalPages: number;
    totalRecords: number;
  }>({ currentPage: 1, totalPages: 1, totalRecords: 0 });

  const loadCalls = useCallback(async (page: number = 1) => {
    try {
      setLoading(true);
      setError(null);

      const options: { page: number; limit: number; status?: string; escalated?: boolean } = {
        page,
        limit: 20,
      };

      if (statusFilter !== 'all') {
        options.status = statusFilter;
      }

      if (escalatedFilter !== 'all') {
        options.escalated = escalatedFilter;
      }

      const result = await fetchCalls(options);

      const transformedCalls = result.calls.map(transformCallRecord);
      setCalls(transformedCalls);

      if (result.pagination) {
        setPagination({
          currentPage: result.pagination.currentPage,
          totalPages: result.pagination.totalPages,
          totalRecords: result.pagination.totalRecords,
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load calls');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, escalatedFilter]);

  useEffect(() => {
    loadCalls(1);
  }, [loadCalls]);

  const handlePageChange = (page: number) => {
    loadCalls(page);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Filters */}
      <div className="bg-white rounded-xl border border-neutral-200/60 shadow-soft p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <label htmlFor="status-filter" className="text-sm font-medium text-secondary-600">
              Status:
            </label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-neutral-50 border border-neutral-200 rounded-lg text-sm text-secondary-700 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
            >
              {STATUS_OPTIONS.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="escalated-filter" className="text-sm font-medium text-secondary-600">
              Escalated:
            </label>
            <select
              id="escalated-filter"
              value={String(escalatedFilter)}
              onChange={(e) => {
                const val = e.target.value;
                setEscalatedFilter(val === 'all' ? 'all' : val === 'true');
              }}
              className="px-3 py-2 bg-neutral-50 border border-neutral-200 rounded-lg text-sm text-secondary-700 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
            >
              <option value="all">All</option>
              <option value="true">Yes</option>
              <option value="false">No</option>
            </select>
          </div>

          <div className="ml-auto text-sm text-secondary-500">
            {loading ? (
              <span>Loading...</span>
            ) : (
              <>
                Showing <span className="font-semibold text-primary-600">{calls.length}</span> of{' '}
                <span className="font-semibold text-primary-600">{pagination.totalRecords}</span> calls
              </>
            )}
          </div>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-error-light border border-error/20 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <svg className="w-5 h-5 text-error" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <p className="text-error-dark">{error}</p>
            <button
              onClick={() => loadCalls(pagination.currentPage)}
              className="ml-auto text-sm font-medium text-error hover:text-error-dark"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && calls.length === 0 && (
        <div className="bg-white rounded-xl border border-neutral-200/60 shadow-soft p-12">
          <div className="flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mb-4" />
            <p className="text-secondary-500">Loading calls...</p>
          </div>
        </div>
      )}

      {/* Table */}
      {(!loading || calls.length > 0) && <DataTable calls={calls} />}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => handlePageChange(pagination.currentPage - 1)}
            disabled={pagination.currentPage <= 1 || loading}
            className="px-4 py-2 text-sm font-medium text-secondary-600 bg-white border border-neutral-200 rounded-lg hover:bg-neutral-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Previous
          </button>

          <div className="flex items-center gap-1">
            {Array.from({ length: Math.min(pagination.totalPages, 5) }, (_, i) => {
              let pageNum: number;
              if (pagination.totalPages <= 5) {
                pageNum = i + 1;
              } else if (pagination.currentPage <= 3) {
                pageNum = i + 1;
              } else if (pagination.currentPage >= pagination.totalPages - 2) {
                pageNum = pagination.totalPages - 4 + i;
              } else {
                pageNum = pagination.currentPage - 2 + i;
              }

              return (
                <button
                  key={pageNum}
                  onClick={() => handlePageChange(pageNum)}
                  disabled={loading}
                  className={`w-10 h-10 text-sm font-medium rounded-lg transition-colors ${
                    pageNum === pagination.currentPage
                      ? 'bg-primary-500 text-white'
                      : 'text-secondary-600 bg-white border border-neutral-200 hover:bg-neutral-50'
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => handlePageChange(pagination.currentPage + 1)}
            disabled={pagination.currentPage >= pagination.totalPages || loading}
            className="px-4 py-2 text-sm font-medium text-secondary-600 bg-white border border-neutral-200 rounded-lg hover:bg-neutral-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
